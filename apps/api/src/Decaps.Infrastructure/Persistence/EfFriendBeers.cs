using Decaps.Application.Beers;
using Decaps.Application.Friends;
using Decaps.Application.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfFriendBeers(DecapsDbContext context) : IFriendBeers
{
    private const int LatestBeersLimit = 100;

    public async Task<BeerAmongFriends?> ReadBeerAsync(
        MemberId member,
        BeerId beer,
        CancellationToken cancellationToken)
    {
        if (await context.Beers.AsNoTracking().SingleOrDefaultAsync(known => known.Id == beer, cancellationToken)
            is not { } described)
        {
            return null;
        }

        var friends = await context.FollowedBy(member)
            .Join(
                context.OwnedBeers().Where(collected => collected.BeerId == beer),
                friend => friend.Id,
                collected => collected.MemberId,
                (friend, collected) => new { friend, collected })
            .OrderByDescending(owned => owned.collected.AddedAt)
            .Select(owned => new
            {
                Member = owned.friend,
                Formats = owned.collected.Formats
                    .Where(format => format.RemovedAt == null)
                    .OrderBy(format => format.AddedAt)
                    .Select(format => format.Format)
                    .ToList(),
                owned.collected.Rating,
            })
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        var tiers = await context.ReadTiersAsync(friends.Select(friend => friend.Member.Id), cancellationToken);
        return new BeerAmongFriends(
            described,
            friends.ConvertAll(friend => new FriendWithBeer(
                ShownMember.Of(friend.Member, tiers[friend.Member.Id]),
                friend.Formats,
                friend.Rating)),
            await ReadTotalsAsync(beer, cancellationToken),
            await context.CheckedBeers().AnyAsync(known => known.Id == beer, cancellationToken),
            await context.BeersToFind().AnyAsync(known => known.Id == beer, cancellationToken),
            await context.BeersHiddenFrom(member).AnyAsync(known => known.Id == beer, cancellationToken),
            await context.ReadTasteProfileAsync(beer, cancellationToken),
            await context.ReadInfoAsync(beer, cancellationToken),
            await ReadOwnCheersAsync(member, beer, cancellationToken),
            await context.Wishes.AnyAsync(wish => wish.MemberId == member && wish.BeerId == beer, cancellationToken),
            await context.ReadCompletedByAsync(described, member, cancellationToken));
    }

    public async Task<PublicBeer?> ReadPublicBeerAsync(BeerId beer, CancellationToken cancellationToken)
    {
        if (await context.CheckedBeers().SingleOrDefaultAsync(known => known.Id == beer, cancellationToken)
            is not { } described)
        {
            return null;
        }

        var formats = await context.OwnedBeers()
            .Where(collected => collected.BeerId == beer)
            .SelectMany(collected => collected.Formats)
            .Where(format => format.RemovedAt == null)
            .GroupBy(format => format.Format)
            .OrderByDescending(owned => owned.Count())
            .ThenBy(owned => owned.Key)
            .Select(owned => owned.Key)
            .ToListAsync(cancellationToken);
        return new PublicBeer(
            described,
            await context.BeersToFind().AnyAsync(known => known.Id == beer, cancellationToken),
            formats,
            await ReadTotalsAsync(beer, cancellationToken),
            await context.ReadTasteProfileAsync(beer, cancellationToken));
    }

    public async Task<IReadOnlyList<FriendBeer>> ReadLatestBeersAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var latest = await context.FollowedBy(member)
            .Join(
                context.OwnedBeers(),
                friend => friend.Id,
                collected => collected.MemberId,
                (friend, collected) => new { friend, collected })
            .OrderByDescending(added => added.collected.AddedAt)
            .Take(LatestBeersLimit)
            .Join(
                context.Beers,
                added => added.collected.BeerId,
                beer => beer.Id,
                (added, beer) => new { added.friend, added.collected, beer })
            .OrderByDescending(added => added.collected.AddedAt)
            .Select(added => new
            {
                Member = added.friend,
                Beer = SeenBeer.Of(
                    added.beer,
                    context.BeersHiddenFrom(member).Any(hidden => hidden.Id == added.beer.Id)),
                Format = added.collected.Formats
                    .Where(format => format.RemovedAt == null)
                    .OrderBy(format => format.AddedAt)
                    .Select(format => format.Format)
                    .First(),
                added.collected.Rating,
                added.collected.AddedAt,
                IsDiscovery = added.collected.IsDiscovery || context.Additions.Any(addition =>
                    addition.MemberId == added.friend.Id
                    && addition.BeerId == added.beer.Id
                    && addition.Name != null),
                Cheers = new Cheers(
                    context.Cheers.Any(cheer =>
                        cheer.FriendId == added.friend.Id
                        && cheer.ScanId == added.collected.ScanId
                        && cheer.MemberId == member),
                    context.Cheers
                        .Where(cheer =>
                            cheer.FriendId == added.friend.Id
                            && cheer.ScanId == added.collected.ScanId
                            && cheer.MemberId != member)
                        .OrderBy(cheer => cheer.RaisedAt)
                        .Join(context.ShownMembersFor(member), cheer => cheer.MemberId, other => other.Id, (_, other) => other.Username)
                        .ToList()),
            })
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        var tiers = await context.ReadTiersAsync(latest.Select(added => added.Member.Id), cancellationToken);
        return latest.ConvertAll(added => new FriendBeer(
            ShownMember.Of(added.Member, tiers[added.Member.Id]),
            added.Beer,
            added.Format,
            added.Rating,
            added.AddedAt,
            added.IsDiscovery,
            added.Cheers));
    }

    private async Task<IReadOnlyList<Username>> ReadOwnCheersAsync(
        MemberId member,
        BeerId beer,
        CancellationToken cancellationToken) =>
        await context.OwnedBeers()
            .Where(collected => collected.MemberId == member && collected.BeerId == beer)
            .Join(
                context.Cheers,
                collected => new { FriendId = collected.MemberId, collected.ScanId },
                cheer => new { cheer.FriendId, cheer.ScanId },
                (_, cheer) => cheer)
            .OrderBy(cheer => cheer.RaisedAt)
            .Join(context.ShownMembersFor(member), cheer => cheer.MemberId, other => other.Id, (_, other) => other.Username)
            .ToListAsync(cancellationToken);

    private async Task<BeerTotals> ReadTotalsAsync(BeerId beer, CancellationToken cancellationToken) =>
        new(await context.OwnedBeers()
            .Where(collected => collected.BeerId == beer)
            .Select(collected => new BeerOpinion(collected.Rating, collected.IsLiked))
            .ToListAsync(cancellationToken));
}
