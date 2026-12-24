using System.Linq.Expressions;
using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCatalogEditor(DecapsDbContext context, TimeProvider time) : ICatalogEditor
{
    public async Task<IReadOnlyList<CatalogEntry>> DescribeAsync(
        IReadOnlyList<Beer> beers,
        CancellationToken cancellationToken)
    {
        var ids = beers.Select(beer => beer.Id).ToList();
        var counts = await context.Beers
            .Where(beer => ids.Contains(beer.Id))
            .Select(beer => new
            {
                beer.Id,
                Members = context.CollectedBeers.Count(collected =>
                    collected.BeerId == beer.Id && collected.Formats.Any(format => format.RemovedAt == null)),
                Codes = context.BeerCodes.Count(code => code.BeerId == beer.Id),
                IsToCheck = context.Additions.Any(addition =>
                    addition.BeerId == beer.Id && addition.Status == ReviewStatus.ToCheck && addition.Name != null),
            })
            .ToDictionaryAsync(counted => counted.Id, cancellationToken);
        return [.. beers
            .Where(beer => counts.ContainsKey(beer.Id))
            .Select(beer => (Beer: beer, Counted: counts[beer.Id]))
            .Select(entry => new CatalogEntry(
                entry.Beer,
                entry.Counted.Members,
                entry.Counted.Codes,
                entry.Counted.IsToCheck))];
    }

    public Task<CatalogChange> CorrectAsync(Beer beer, CancellationToken cancellationToken) =>
        context.SaveAsync(() => ReplaceAsync(beer, stored => stored.Id == beer.Id, cancellationToken), cancellationToken);

    public Task<CatalogChange> CorrectAsync(BeerCode code, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () => code.BeerId is not { } beer || await ExistsAsync(beer, cancellationToken)
                ? await ReplaceAsync(code, stored => stored.Gtin == code.Gtin, cancellationToken)
                : CatalogChange.NotFound,
            cancellationToken);

    public Task<CatalogChange> MergeAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (!await ExistsAsync(kept, cancellationToken)
                    || await context.RemoveBeerAsync(duplicate, cancellationToken) != CatalogChange.Done)
                {
                    return CatalogChange.NotFound;
                }

                if (await context.IsToCheckAsync(kept, cancellationToken))
                {
                    return CatalogChange.BeerToCheck;
                }

                await MoveCodesAsync(kept, duplicate, cancellationToken);
                await MoveCollectedAsync(kept, duplicate, cancellationToken);
                await MoveAdditionsAsync(kept, duplicate, cancellationToken);
                await MoveCorrectionsAsync(kept, duplicate, cancellationToken);
                return CatalogChange.Done;
            },
            cancellationToken);

    public Task<CatalogChange> DeleteAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.SaveAsync(
            () => context.DeleteBeerAsync(beer, time.GetUtcNow(), cancellationToken),
            cancellationToken);

    private Task<bool> ExistsAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.Beers.AnyAsync(candidate => candidate.Id == beer, cancellationToken);

    private async Task<CatalogChange> ReplaceAsync<TEntity>(
        TEntity corrected,
        Expression<Func<TEntity, bool>> isTheSame,
        CancellationToken cancellationToken)
        where TEntity : class
    {
        var stored = await context.Set<TEntity>().SingleOrDefaultAsync(isTheSame, cancellationToken);
        if (stored is null)
        {
            return CatalogChange.NotFound;
        }

        context.Entry(stored).CurrentValues.SetValues(corrected);
        return CatalogChange.Done;
    }

    private async Task MoveCodesAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var codes = await context.BeerCodes.Where(code => code.BeerId == duplicate).ToListAsync(cancellationToken);
        codes.ForEach(code => context.Entry(code).Property(stored => stored.BeerId).CurrentValue = kept);
    }

    private async Task MoveAdditionsAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var additions = await context.Additions
            .Where(addition => addition.BeerId == duplicate)
            .ToListAsync(cancellationToken);
        additions.ForEach(addition => addition.FollowTo(kept, now));
    }

    private async Task MoveCorrectionsAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var claims = await context.CodeClaims.Where(claim => claim.BeerId == duplicate).ToListAsync(cancellationToken);
        claims.ForEach(claim => claim.FollowTo(kept));

        var requests = await context.ChangeRequests
            .Where(request => request.BeerId == kept || request.BeerId == duplicate)
            .ToListAsync(cancellationToken);
        var busy = requests
            .Where(request => request.BeerId == kept && request.Status == ReviewStatus.ToCheck)
            .Select(request => request.MemberId)
            .ToHashSet();
        foreach (var request in requests.Where(request => request.BeerId == duplicate))
        {
            if (request is { Status: ReviewStatus.ToCheck, MemberId: not null } && busy.Contains(request.MemberId))
            {
                context.Remove(request);
            }
            else
            {
                request.FollowTo(kept);
            }
        }
    }

    private async Task MoveCollectedAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var collected = await context.CollectedBeers
            .Where(candidate => candidate.BeerId == kept || candidate.BeerId == duplicate)
            .ToListAsync(cancellationToken);
        var owned = collected.Where(candidate => candidate.BeerId == kept).ToDictionary(candidate => candidate.MemberId);
        foreach (var moving in collected.Where(candidate => candidate.BeerId == duplicate))
        {
            if (owned.TryGetValue(moving.MemberId, out var target))
            {
                target.Absorb(moving);
                context.MarkChanged(target);
            }
            else
            {
                context.Add(moving.MoveTo(kept));
            }

            context.Remove(moving);
        }
    }
}
