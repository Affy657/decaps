using Decaps.Application.Collections;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfFavoriteStore(DecapsDbContext context) : IFavoriteStore
{
    public async Task<bool> ReplaceIfOwnedAsync(
        MemberId member,
        Favorites favorites,
        CancellationToken cancellationToken)
    {
        var strategy = context.Database.CreateExecutionStrategy();
        while (true)
        {
            var isReplaced = await strategy.ExecuteAsync(
                cancelled => TryReplaceAsync(member, favorites, cancelled),
                cancellationToken);
            if (isReplaced is { } answer)
            {
                return answer;
            }
        }
    }

    private async Task<bool?> TryReplaceAsync(MemberId member, Favorites favorites, CancellationToken cancellationToken)
    {
        context.ChangeTracker.Clear();
        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        await context.LockAsync(member, cancellationToken);
        var collected = await context.CollectedBeers
            .Where(beer => beer.MemberId == member)
            .Where(beer => beer.FavoritePosition != null || favorites.Beers.Contains(beer.BeerId))
            .ToListAsync(cancellationToken);
        if (collected.Count(beer => beer.IsOwned && favorites.PositionOf(beer.BeerId) is not null) < favorites.Beers.Count)
        {
            return false;
        }

        foreach (var beer in collected.Where(beer => beer.FavoritePosition != favorites.PositionOf(beer.BeerId)))
        {
            beer.PutInFavorites(favorites.PositionOf(beer.BeerId));
            context.MarkChanged(beer);
        }

        if (!await context.TrySaveChangesAsync(cancellationToken))
        {
            return null;
        }

        await transaction.CommitAsync(cancellationToken);
        return true;
    }
}
