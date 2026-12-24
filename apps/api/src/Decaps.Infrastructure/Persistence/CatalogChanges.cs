using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class CatalogChanges
{
    public static async Task<CatalogChange> SaveAsync(
        this DecapsDbContext context,
        Func<Task<CatalogChange>> change,
        CancellationToken cancellationToken)
    {
        while (true)
        {
            var outcome = await change();
            if (outcome != CatalogChange.Done || await context.TrySaveChangesAsync(cancellationToken))
            {
                return outcome;
            }
        }
    }

    public static Task<bool> IsToCheckAsync(
        this DecapsDbContext context,
        BeerId beer,
        CancellationToken cancellationToken) =>
        context.Additions.AnyAsync(
            addition => addition.BeerId == beer && addition.Status == AdditionStatus.ToCheck && addition.Name != null,
            cancellationToken);

    public static void MarkChanged(this DecapsDbContext context, CollectedBeer collected)
    {
        context.Entry(collected).Property<int>(CollectedBeerConfiguration.Version).CurrentValue++;
        if (collected.IsForgotten)
        {
            context.Remove(collected);
        }
    }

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

    public static async Task<CatalogChange> DeleteBeerAsync(
        this DecapsDbContext context,
        BeerId beer,
        DateTimeOffset at,
        CancellationToken cancellationToken)
    {
        context.RemoveRange(await context.CollectedBeers
            .Where(collected => collected.BeerId == beer)
            .ToListAsync(cancellationToken));
        context.RemoveRange(await context.BeerCodes
            .Where(code => code.BeerId == beer)
            .ToListAsync(cancellationToken));
        var additions = await context.Additions
            .Where(addition => addition.BeerId == beer && addition.Status == AdditionStatus.ToCheck)
            .ToListAsync(cancellationToken);
        additions.ForEach(addition => addition.Reject(at));
        return await context.RemoveBeerAsync(beer, cancellationToken);
    }
}
