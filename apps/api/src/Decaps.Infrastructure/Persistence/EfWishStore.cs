using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfWishStore(DecapsDbContext context) : IWishStore
{
    private IQueryable<CollectedBeer> Collected =>
        context.CollectedBeers.AsNoTracking().Where(collected => collected.Formats.Any(format => format.RemovedAt == null));

    public async Task<bool> KeepAsync(Wish wish, CancellationToken cancellationToken)
    {
        context.Wishes.Add(wish);
        return await context.TrySaveChangesAsync(cancellationToken)
            || await context.Beers.AnyAsync(beer => beer.Id == wish.BeerId, cancellationToken);
    }

    public Task ForgetAsync(MemberId member, BeerId beer, CancellationToken cancellationToken) =>
        context.Wishes
            .Where(wish => wish.MemberId == member && wish.BeerId == beer)
            .ExecuteDeleteAsync(cancellationToken);

    public async Task<IReadOnlyList<WishedBeer>> ReadAsync(MemberId member, CancellationToken cancellationToken) =>
        await context.Wishes
            .Where(wish => wish.MemberId == member
                && !Collected.Any(collected => collected.MemberId == member && collected.BeerId == wish.BeerId))
            .OrderByDescending(wish => wish.MadeAt)
            .Join(
                context.Beers,
                wish => wish.BeerId,
                beer => beer.Id,
                (wish, beer) => new WishedBeer(
                    SeenBeer.Of(beer, context.BeersHiddenFrom(member).Any(hidden => hidden.Id == beer.Id)),
                    Collected
                        .Where(collected => collected.BeerId == beer.Id)
                        .SelectMany(collected => collected.Formats)
                        .Where(format => format.RemovedAt == null)
                        .GroupBy(format => format.Format)
                        .OrderByDescending(owned => owned.Count())
                        .ThenBy(owned => owned.Key)
                        .Select(owned => (BeerFormat?)owned.Key)
                        .FirstOrDefault(),
                    context.BeersToFind().Any(known => known.Id == beer.Id)))
            .AsNoTracking()
            .ToListAsync(cancellationToken);
}
