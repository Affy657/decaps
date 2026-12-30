using Decaps.Application;
using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Reviews;
using Decaps.Domain.Series;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class CatalogChanges
{
    public static Task<CatalogChange> SaveAsync(
        this DecapsDbContext context,
        Func<Task<CatalogChange>> change,
        CancellationToken cancellationToken) =>
        Attempts.UntilAnsweredAsync<CatalogChange>(async () =>
        {
            var outcome = await change();
            return outcome != CatalogChange.Done || await context.TrySaveChangesAsync(cancellationToken) ? outcome : null;
        });

    public static Task<bool> IsToCheckAsync(
        this DecapsDbContext context,
        BeerId beer,
        CancellationToken cancellationToken) =>
        context.NewBeersToCheck().AnyAsync(addition => addition.BeerId == beer, cancellationToken);

    public static IQueryable<Addition> NewBeersToCheck(this DecapsDbContext context) =>
        context.Additions.Where(addition => addition.Status == ReviewStatus.ToCheck && addition.Name != null);

    public static void MarkChanged(this DecapsDbContext context, CollectedBeer collected)
    {
        context.Entry(collected).Property<int>(CollectedBeerConfiguration.Version).CurrentValue++;
        if (collected.IsForgotten)
        {
            context.Remove(collected);
        }
    }

    public static void MarkChanged(this DecapsDbContext context, BeerSeries series) =>
        context.Entry(series).Property<int>(BeerSeriesConfiguration.Version).CurrentValue++;

    public static async Task<CatalogChange> RemoveBeerAsync(
        this DecapsDbContext context,
        BeerId beer,
        CancellationToken cancellationToken)
    {
        var stored = await context.Beers.SingleOrDefaultAsync(candidate => candidate.Id == beer, cancellationToken);
        if (stored is null)
        {
            return CatalogChange.NotFound;
        }

        context.Remove(stored);
        return CatalogChange.Done;
    }

    public static async Task ReplaceInfoAsync(
        this DecapsDbContext context,
        BeerInfo info,
        CancellationToken cancellationToken)
    {
        var isKnown = await context.BeerInfos.AnyAsync(known => known.BeerId == info.BeerId, cancellationToken);
        context.Entry(info).State = (isKnown, info.IsEmpty) switch
        {
            (true, true) => EntityState.Deleted,
            (true, false) => EntityState.Modified,
            (false, true) => EntityState.Detached,
            _ => EntityState.Added,
        };
    }

    public static CatalogChange AnswerOf(bool? isDecided) =>
        isDecided == true ? CatalogChange.Done : CatalogChange.NotFound;

    public static async Task DeleteCodesAsync(
        this DecapsDbContext context,
        IReadOnlyList<BeerCode> codes,
        DateTimeOffset at,
        CancellationToken cancellationToken)
    {
        var deleted = codes.Select(code => code.Gtin).ToList();
        var claims = await context.CodeClaims
            .Where(claim => deleted.Contains(claim.Gtin) && claim.Status == ReviewStatus.ToCheck)
            .ToListAsync(cancellationToken);
        claims.ForEach(claim => claim.Reject(at));
        context.RemoveRange(codes);
    }

    public static async Task<CatalogChange> DeleteBeerAsync(
        this DecapsDbContext context,
        BeerId beer,
        DateTimeOffset at,
        CancellationToken cancellationToken)
    {
        context.RemoveRange(await context.CollectedBeers
            .Where(collected => collected.BeerId == beer)
            .ToListAsync(cancellationToken));
        var codes = await context.BeerCodes.Where(code => code.BeerId == beer).ToListAsync(cancellationToken);
        await context.DeleteCodesAsync(codes.FindAll(code => !code.IsPack), at, cancellationToken);
        codes.FindAll(code => code.IsPack)
            .ForEach(pack => context.Entry(pack).Property(stored => stored.BeerId).CurrentValue = null);
        var claims = await context.CodeClaims
            .Where(claim => claim.BeerId == beer)
            .ToListAsync(cancellationToken);
        claims.ForEach(claim => claim.Reject(at));
        var requests = await context.ChangeRequests
            .Where(request => request.BeerId == beer)
            .ToListAsync(cancellationToken);
        requests.ForEach(request => request.Reject(at));
        var additions = await context.Additions
            .Where(addition => addition.BeerId == beer && addition.Status == ReviewStatus.ToCheck)
            .ToListAsync(cancellationToken);
        additions.ForEach(addition => addition.Reject(at));
        return await context.RemoveBeerAsync(beer, cancellationToken);
    }
}
