using System.Linq.Expressions;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCatalogEditor(DecapsDbContext context) : ICatalogEditor
{
    public Task<bool> CorrectAsync(Beer beer, CancellationToken cancellationToken) =>
        SaveAsync(() => ReplaceAsync(beer, stored => stored.Id == beer.Id, cancellationToken), cancellationToken);

    public Task<bool> CorrectAsync(BeerCode code, CancellationToken cancellationToken) =>
        SaveAsync(
            async () => (code.BeerId is not { } beer || await ExistsAsync(beer, cancellationToken))
                && await ReplaceAsync(code, stored => stored.Gtin == code.Gtin, cancellationToken),
            cancellationToken);

    public Task<bool> MergeAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken) =>
        SaveAsync(
            async () =>
            {
                if (!await ExistsAsync(kept, cancellationToken) || !await RemoveAsync(duplicate, cancellationToken))
                {
                    return false;
                }

                await MoveCodesAsync(kept, duplicate, cancellationToken);
                await MoveCollectedAsync(kept, duplicate, cancellationToken);
                return true;
            },
            cancellationToken);

    public Task<bool> DeleteAsync(BeerId beer, CancellationToken cancellationToken) =>
        SaveAsync(
            async () =>
            {
                context.RemoveRange(await context.CollectedBeers
                    .Where(collected => collected.BeerId == beer)
                    .ToListAsync(cancellationToken));
                context.RemoveRange(await context.BeerCodes
                    .Where(code => code.BeerId == beer)
                    .ToListAsync(cancellationToken));
                return await RemoveAsync(beer, cancellationToken);
            },
            cancellationToken);

    private async Task<bool> SaveAsync(Func<Task<bool>> change, CancellationToken cancellationToken)
    {
        while (true)
        {
            if (!await change())
            {
                return false;
            }

            if (await context.TrySaveChangesAsync(cancellationToken))
            {
                return true;
            }
        }
    }

    private Task<bool> ExistsAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.Beers.AnyAsync(candidate => candidate.Id == beer, cancellationToken);

    private async Task<bool> ReplaceAsync<TEntity>(
        TEntity corrected,
        Expression<Func<TEntity, bool>> isTheSame,
        CancellationToken cancellationToken)
        where TEntity : class
    {
        var stored = await context.Set<TEntity>().SingleOrDefaultAsync(isTheSame, cancellationToken);
        if (stored is not null)
        {
            context.Entry(stored).CurrentValues.SetValues(corrected);
        }

        return stored is not null;
    }

    private async Task<bool> RemoveAsync(BeerId beer, CancellationToken cancellationToken)
    {
        var stored = await context.Beers.SingleOrDefaultAsync(candidate => candidate.Id == beer, cancellationToken);
        if (stored is not null)
        {
            context.Remove(stored);
        }

        return stored is not null;
    }

    private async Task MoveCodesAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken)
    {
        var codes = await context.BeerCodes.Where(code => code.BeerId == duplicate).ToListAsync(cancellationToken);
        codes.ForEach(code => context.Entry(code).Property(stored => stored.BeerId).CurrentValue = kept);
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
                context.Entry(target).Property<int>(CollectedBeerConfiguration.Version).CurrentValue++;
            }
            else
            {
                context.Add(moving.MoveTo(kept));
            }

            context.Remove(moving);
        }
    }
}
