using Decaps.Application;
using Decaps.Application.Collections;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfFavoriteStore(DecapsDbContext context) : IFavoriteStore
{
    public Task<bool> ReplaceIfOwnedAsync(
        MemberId member,
        Favorites favorites,
        CancellationToken cancellationToken) =>
        Attempts.UntilAnsweredAsync(() => context.InTransactionAsync(
            cancelled => TryReplaceAsync(member, favorites, cancelled),
            isReplaced => isReplaced is true,
            cancellationToken));

    private async Task<bool?> TryReplaceAsync(MemberId member, Favorites favorites, CancellationToken cancellationToken)
    {
        await context.LockAsync(member, cancellationToken);
        var collected = await context.CollectedBeers
            .Where(beer => beer.MemberId == member)
            .Where(beer => beer.FavoritePosition != null || favorites.Beers.Contains(beer.BeerId))
            .ToListAsync(cancellationToken);
        if (collected.Count(beer => CanTakePlace(beer, favorites)) < favorites.Beers.Count)
        {
            return false;
        }

        foreach (var beer in collected)
        {
            var before = (beer.FavoritePosition, beer.FavoriteFormat);
            Place(beer, favorites);
            if (before != (beer.FavoritePosition, beer.FavoriteFormat))
            {
                context.MarkChanged(beer);
            }
        }

        return await context.TrySaveChangesAsync(cancellationToken) ? true : null;
    }

    private static bool CanTakePlace(CollectedBeer beer, Favorites favorites) =>
        beer.IsOwned
        && favorites.PositionOf(beer.BeerId) is not null
        && (favorites.FormatOf(beer.BeerId) is not { } format || beer.Owns(format));

    private static void Place(CollectedBeer beer, Favorites favorites)
    {
        if (favorites.PositionOf(beer.BeerId) is { } position)
        {
            beer.PutInFavorites(position, favorites.FormatOf(beer.BeerId));
        }
        else
        {
            beer.LeaveFavorites();
        }
    }
}
