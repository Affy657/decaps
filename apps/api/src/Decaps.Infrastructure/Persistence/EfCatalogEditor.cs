using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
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

    public async Task<CatalogBeer?> ReadAsync(BeerId beer, CancellationToken cancellationToken)
    {
        if (await context.Beers.AsNoTracking().SingleOrDefaultAsync(known => known.Id == beer, cancellationToken)
            is not { } stored)
        {
            return null;
        }

        var codes = await context.BeerCodes.AsNoTracking()
            .Where(code => code.BeerId == beer)
            .OrderBy(code => code.Gtin)
            .ToListAsync(cancellationToken);
        var entries = await DescribeAsync([stored], cancellationToken);
        var info = await context.FindInfoAsync(beer, cancellationToken);
        return entries is [var entry] ? new CatalogBeer(entry, codes, info) : null;
    }

    public Task<CatalogChange> AddAsync(Beer beer, BeerCode? code, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (await ExistsAsync(beer.Id, cancellationToken))
                {
                    return CatalogChange.Done;
                }

                if (code is not null)
                {
                    if (await context.BeerCodes.AnyAsync(known => known.Gtin == code.Gtin, cancellationToken)
                        || await context.ExtraCodes.AnyAsync(known => known.Gtin == code.Gtin, cancellationToken))
                    {
                        return CatalogChange.CodeTaken;
                    }

                    context.Add(code);
                }

                context.Add(beer);
                return CatalogChange.Done;
            },
            cancellationToken);

    public Task<CatalogChange> CorrectAsync(Beer beer, CancellationToken cancellationToken) =>
        ChangeAsync(
            beer.Id,
            stored => context.Entry(stored).CurrentValues.SetValues(beer with { IsWrittenAhead = stored.IsWrittenAhead }),
            cancellationToken);

    public Task<CatalogChange> CorrectAsync(BeerCode code, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var stored = await context.BeerCodes.SingleOrDefaultAsync(
                    known => known.Gtin == code.Gtin,
                    cancellationToken);
                if (stored is null || (code.BeerId is { } known && !await ExistsAsync(known, cancellationToken)))
                {
                    return CatalogChange.NotFound;
                }

                if (code.BeerId is { } beer
                    && beer != stored.BeerId
                    && await context.IsToCheckAsync(beer, cancellationToken))
                {
                    return CatalogChange.BeerToCheck;
                }

                if (code.BeerId == stored.BeerId && code.Format is { } right)
                {
                    await context.CorrectFormatAsync(stored, right, time.GetUtcNow(), cancellationToken);
                    await context.MovePhotoAsync(stored, right, cancellationToken);
                }

                context.Entry(stored).CurrentValues.SetValues(code);
                return CatalogChange.Done;
            },
            cancellationToken);

    public Task<CatalogChange> DetachAsync(Gtin code, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var detached = await context.BeerCodes
                    .Where(candidate => candidate.Gtin == code)
                    .ToListAsync(cancellationToken);
                var now = time.GetUtcNow();
                await context.DeleteCodesAsync(detached, now, cancellationToken);
                var additions = await context.Additions
                    .Where(addition => addition.Gtin == code
                        && addition.Name == null
                        && !addition.IsPhoto
                        && addition.Status == ReviewStatus.ToCheck)
                    .ToListAsync(cancellationToken);
                additions.ForEach(addition => addition.Reject(now));
                return detached is [] ? CatalogChange.NotFound : CatalogChange.Done;
            },
            cancellationToken);

    public Task<CatalogChange> PhotographAsync(
        BeerId beer,
        BeerFormat format,
        PhotoName photo,
        CancellationToken cancellationToken) =>
        ChangeAsync(beer, stored => stored.Show(format, photo), cancellationToken);

    public Task<CatalogChange> MergeAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (kept == duplicate
                    || !await ExistsAsync(kept, cancellationToken)
                    || !await ExistsAsync(duplicate, cancellationToken))
                {
                    return CatalogChange.NotFound;
                }

                if (await context.IsToCheckAsync(kept, cancellationToken))
                {
                    return CatalogChange.BeerToCheck;
                }

                if (await IsOnlyOneAlcoholFreeAsync(kept, duplicate, cancellationToken))
                {
                    return CatalogChange.OnlyOneAlcoholFree;
                }

                var finder = await FindFinderAsync(kept, duplicate, cancellationToken);
                await MovePhotosAsync(kept, duplicate, cancellationToken);
                await MoveInfoAsync(kept, duplicate, cancellationToken);
                await MoveCodesAsync(kept, duplicate, cancellationToken);
                await MoveCollectedAsync(kept, duplicate, cancellationToken);
                DiscoverFor(finder, kept);
                await MoveAdditionsAsync(kept, duplicate, cancellationToken);
                await MoveCorrectionsAsync(kept, duplicate, cancellationToken);
                await MoveSentAsync(kept, duplicate, cancellationToken);
                await MoveWishesAsync(kept, duplicate, cancellationToken);
                await MoveNotificationsAsync(kept, duplicate, cancellationToken);
                await MoveSeriesAsync(kept, duplicate, cancellationToken);
                return await context.RemoveBeerAsync(duplicate, cancellationToken);
            },
            cancellationToken);

    public Task<CatalogChange> DeleteAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.SaveAsync(
            () => context.DeleteBeerAsync(beer, time.GetUtcNow(), cancellationToken),
            cancellationToken);

    private async Task<bool> IsOnlyOneAlcoholFreeAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var both = await context.Beers
            .Where(beer => beer.Id == kept || beer.Id == duplicate)
            .ToListAsync(cancellationToken);
        return both.DistinctBy(beer => beer.IsAlcoholFree).Count() > 1;
    }

    private async Task<MemberId?> FindFinderAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var finder = await context.NewBeersToCheck()
            .Where(addition => addition.BeerId == duplicate)
            .Select(addition => addition.MemberId)
            .SingleOrDefaultAsync(cancellationToken);
        return finder is { } member && await context.IsNeverSeenAsync(kept, member, cancellationToken) ? finder : null;
    }

    private void DiscoverFor(MemberId? finder, BeerId beer) =>
        context.CollectedBeers.Local
            .SingleOrDefault(collected => collected.BeerId == beer && collected.MemberId == finder)
            ?.Discover();

    private Task<bool> ExistsAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.Beers.AnyAsync(candidate => candidate.Id == beer, cancellationToken);

    private Task<CatalogChange> ChangeAsync(BeerId beer, Action<Beer> change, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var stored = await context.Beers.SingleOrDefaultAsync(known => known.Id == beer, cancellationToken);
                if (stored is null)
                {
                    return CatalogChange.NotFound;
                }

                change(stored);
                return CatalogChange.Done;
            },
            cancellationToken);

    private async Task MovePhotosAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var target = await context.Beers.SingleAsync(beer => beer.Id == kept, cancellationToken);
        var moving = await context.Beers.SingleAsync(beer => beer.Id == duplicate, cancellationToken);
        target.TakePhotosOf(moving);
    }

    private async Task MoveInfoAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var target = await context.FindInfoAsync(kept, cancellationToken);
        await MoveFactsAsync(kept, duplicate, target, cancellationToken);
        if (await context.FindInfoAsync(duplicate, cancellationToken) is not { } moving)
        {
            return;
        }

        await context.ReplaceInfoAsync(
            new BeerInfo
            {
                BeerId = kept,
                BreweryId = target?.BreweryId ?? moving.BreweryId,
                Story = target?.Story ?? moving.Story,
            },
            cancellationToken);
    }

    private async Task MoveFactsAsync(
        BeerId kept,
        BeerId duplicate,
        BeerInfo? target,
        CancellationToken cancellationToken)
    {
        var facts = await context.CatalogFacts
            .Where(fact => fact.BeerId == duplicate)
            .ToListAsync(cancellationToken);
        facts
            .FindAll(fact => fact.IsUndone
                || (fact.Field == CatalogField.Brewery && target?.BreweryId is null)
                || (fact.Field == CatalogField.Story && target?.Story is null))
            .ForEach(fact => fact.FollowTo(kept));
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
        await SettleClaimsAsync(kept, duplicate, cancellationToken);

        var requests = await context.ChangeRequests
            .Where(request => request.BeerId == kept || request.BeerId == duplicate)
            .ToListAsync(cancellationToken);
        var open = requests
            .Where(request => request is { Status: ReviewStatus.ToCheck, MemberId: not null })
            .ToLookup(request => (request.MemberId, request.BeerId));
        foreach (var request in requests.Where(request => request.BeerId == duplicate))
        {
            if (request is { Status: ReviewStatus.ToCheck, MemberId: { } member }
                && open[(member, kept)].SingleOrDefault() is { } same)
            {
                context.RemoveRange(request, same);
                context.Add(ChangeRequest.Open(
                    member,
                    kept,
                    request.Corrections.Join(same.Corrections),
                    same.RequestedAt));
            }
            else
            {
                request.FollowTo(kept);
            }
        }
    }

    private async Task MoveWishesAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var moving = await context.Wishes
            .Where(wish => wish.BeerId == duplicate)
            .ToListAsync(cancellationToken);
        var known = await context.Wishes
            .Where(wish => wish.BeerId == kept)
            .Select(wish => wish.MemberId)
            .ToHashSetAsync(cancellationToken);
        context.RemoveRange(moving);
        context.AddRange(moving.Where(wish => !known.Contains(wish.MemberId)).Select(wish => wish.MoveTo(kept)));
    }

    private async Task MoveSeriesAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var series = await context.Series
            .Include(known => known.Beers)
            .Where(known => known.Beers.Any(beer => beer.BeerId == duplicate))
            .ToListAsync(cancellationToken);
        foreach (var known in series)
        {
            known.Replace(duplicate, kept);
            context.MarkChanged(known);
        }
    }

    private async Task MoveSentAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var sent = await context.SentBeers
            .Where(candidate => candidate.BeerId == kept || candidate.BeerId == duplicate)
            .ToListAsync(cancellationToken);
        var known = sent
            .Where(candidate => candidate.BeerId == kept)
            .ToDictionary(candidate => (candidate.SenderId, candidate.RecipientId));
        foreach (var moving in sent.Where(candidate => candidate.BeerId == duplicate))
        {
            context.Remove(moving);
            if (!known.TryGetValue((moving.SenderId, moving.RecipientId), out var same))
            {
                context.Add(moving.MoveTo(kept));
            }
            else if (moving.TastedAt is { } tastedAt)
            {
                same.Taste(tastedAt);
            }
        }
    }

    private Task<int> MoveNotificationsAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken) =>
        context.ReceivedNotifications
            .Where(received => received.BeerId == duplicate)
            .ExecuteUpdateAsync(change => change.SetProperty(received => received.BeerId, kept), cancellationToken);

    private async Task SettleClaimsAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var settled = await context.CodeClaims
            .Where(claim => (claim.BeerId == kept || claim.BeerId == duplicate)
                && context.BeerCodes.Any(code => code.Gtin == claim.Gtin
                    && (code.BeerId == kept || code.BeerId == duplicate)))
            .ToListAsync(cancellationToken);
        settled.ForEach(claim => claim.Approve(now));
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
