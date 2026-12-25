using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfFriendStore(DecapsDbContext context) : IFriendStore
{
    private const int SearchLimit = 20;
    private const int LatestBeersLimit = 100;

    private static readonly string MembersStartingWith =
        $"SELECT * FROM members WHERE starts_with(username_key, {WithoutAccentsNorCase.Of("{0}")})";

    private IQueryable<CollectedBeer> Collected =>
        context.CollectedBeers.AsNoTracking().Where(collected => collected.Formats.Any(format => format.RemovedAt == null));

    private IQueryable<Beer> CheckedBeers =>
        context.Beers.AsNoTracking().Where(known => !context.Additions.Any(addition =>
            addition.BeerId == known.Id && addition.Name != null && addition.Status != ReviewStatus.Approved));

    public Task<MemberId?> FindAsync(Username username, CancellationToken cancellationToken) =>
        context.MembersNamed(username).Select(member => (MemberId?)member.Id).SingleOrDefaultAsync(cancellationToken);

    public Task<bool> TryAddAsync(Follow follow, CancellationToken cancellationToken)
    {
        context.Follows.Add(follow);
        return context.TrySaveChangesAsync(cancellationToken);
    }

    public Task RemoveAsync(MemberId follower, MemberId followed, CancellationToken cancellationToken) =>
        context.Follows
            .Where(follow => follow.FollowerId == follower && follow.FollowedId == followed)
            .ExecuteDeleteAsync(cancellationToken);

    public async Task<IReadOnlyList<MemberSummary>> SearchAsync(
        MemberId reader,
        Username beginning,
        CancellationToken cancellationToken)
    {
        var members = context.Members
            .FromSqlRaw(MembersStartingWith, beginning.Value)
            .Where(member => member.Id != reader)
            .OrderBy(member => EF.Property<string>(member, MemberConfiguration.UsernameKey))
            .Take(SearchLimit);
        return await Summarize(members, reader).ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MemberSummary>> ReadFollowingAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var followed = FollowedBy(member)
            .OrderByDescending(candidate => Collected.Count(collected => collected.MemberId == candidate.Id))
            .ThenBy(candidate => EF.Property<string>(candidate, MemberConfiguration.UsernameKey));
        return await Summarize(followed, member).ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MemberSummary>> ReadFollowersAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var followers = context.Follows
            .Where(follow => follow.FollowedId == member)
            .OrderByDescending(follow => follow.Since)
            .Join(context.Members, follow => follow.FollowerId, candidate => candidate.Id, (_, candidate) => candidate);
        return await Summarize(followers, member).ToListAsync(cancellationToken);
    }

    public async Task<MemberProfile?> ReadProfileAsync(
        MemberId reader,
        Username username,
        CancellationToken cancellationToken)
    {
        if (await context.MembersNamed(username).AsNoTracking().SingleOrDefaultAsync(cancellationToken) is not { } member)
        {
            return null;
        }

        var isFollowed = await context.Follows.AnyAsync(
            follow => follow.FollowerId == reader && follow.FollowedId == member.Id,
            cancellationToken);
        var beers = await Collected
            .Where(collected => collected.MemberId == member.Id)
            .Join(
                context.Beers,
                collected => collected.BeerId,
                beer => beer.Id,
                (collected, beer) => new CollectedBeerFacts(
                    new BeerTraits(beer.Color, beer.Style, beer.Brand),
                    collected.Rating,
                    collected.Formats.Count(format => format.RemovedAt == null)))
            .ToListAsync(cancellationToken);
        var favorites = await Collected
            .Where(collected => collected.MemberId == member.Id && collected.FavoritePosition != null)
            .Join(
                context.Beers,
                collected => collected.BeerId,
                beer => beer.Id,
                (collected, beer) => new { collected, beer })
            .OrderBy(favorite => favorite.collected.FavoritePosition)
            .Select(favorite => new FavoriteBeer(
                favorite.beer,
                favorite.collected.Formats
                    .Where(format => format.RemovedAt == null)
                    .OrderByDescending(format => format.Format == favorite.collected.FavoriteFormat)
                    .ThenBy(format => format.AddedAt)
                    .Select(format => format.Format)
                    .First()))
            .ToListAsync(cancellationToken);
        var commonBeerCount = await Collected.CountAsync(
            collected => collected.MemberId == member.Id
                && Collected.Any(own => own.MemberId == reader && own.BeerId == collected.BeerId),
            cancellationToken);
        return new MemberProfile(
            member,
            isFollowed,
            favorites,
            new CollectionStatistics(beers, await context.ReadHelpAsync(member.Id, cancellationToken)),
            commonBeerCount);
    }

    public Task<PublicProfile?> ReadPublicProfileAsync(Username username, CancellationToken cancellationToken) =>
        context.MembersNamed(username)
            .Select(member => new PublicProfile(
                member.Username,
                member.BadgeColor,
                member.Language,
                Collected.Count(collected => collected.MemberId == member.Id),
                context.CollectedBeers
                    .Where(collected => collected.MemberId == member.Id)
                    .SelectMany(collected => collected.Formats)
                    .Count(format => format.RemovedAt == null)))
            .SingleOrDefaultAsync(cancellationToken);

    public async Task<IReadOnlyList<Pile>> ReadPilesByNameAsync(MemberId member, CancellationToken cancellationToken)
    {
        var owners = await context.Members.AsNoTracking()
            .Where(candidate => candidate.Id == member
                || context.Follows.Any(follow => follow.FollowerId == member && follow.FollowedId == candidate.Id))
            .OrderBy(candidate => EF.Property<string>(candidate, MemberConfiguration.UsernameKey))
            .Select(candidate => new { candidate.Id, candidate.Username, candidate.BadgeColor, Photo = candidate.Photo == null ? (PhotoName?)null : candidate.Photo.Name })
            .ToListAsync(cancellationToken);
        var ownerIds = owners.ConvertAll(owner => owner.Id);
        var colors = await Collected
            .Where(collected => ownerIds.Contains(collected.MemberId))
            .Join(
                context.Beers,
                collected => collected.BeerId,
                beer => beer.Id,
                (collected, beer) => new { collected.MemberId, beer.Color })
            .GroupBy(owned => owned)
            .Select(group => new { group.Key.MemberId, group.Key.Color, Beers = group.Count() })
            .ToListAsync(cancellationToken);
        var colorsOf = colors.ToLookup(color => color.MemberId, color => new ColorCount(color.Color, color.Beers));

        return owners.ConvertAll(owner => new Pile(
            owner.Username,
            owner.BadgeColor,
            owner.Photo,
            owner.Id == member,
            ColorCount.InOrder(colorsOf[owner.Id])));
    }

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

        var friends = await FollowedBy(member)
            .Join(
                Collected.Where(collected => collected.BeerId == beer),
                friend => friend.Id,
                collected => collected.MemberId,
                (friend, collected) => new { friend, collected })
            .OrderByDescending(owned => owned.collected.AddedAt)
            .Select(owned => new FriendWithBeer(
                owned.friend.Username,
                owned.friend.BadgeColor,
                owned.friend.Photo == null ? null : owned.friend.Photo.Name,
                owned.collected.Formats
                    .Where(format => format.RemovedAt == null)
                    .OrderBy(format => format.AddedAt)
                    .Select(format => format.Format)
                    .ToList(),
                owned.collected.Rating))
            .ToListAsync(cancellationToken);
        return new BeerAmongFriends(
            described,
            friends,
            await ReadTotalsAsync(beer, cancellationToken),
            await CheckedBeers.AnyAsync(known => known.Id == beer, cancellationToken),
            await context.ReadTasteProfileAsync(beer, cancellationToken));
    }

    public async Task<PublicBeer?> ReadPublicBeerAsync(BeerId beer, CancellationToken cancellationToken)
    {
        if (await CheckedBeers.SingleOrDefaultAsync(known => known.Id == beer, cancellationToken)
            is not { } described)
        {
            return null;
        }

        var formats = await Collected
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
            formats,
            await ReadTotalsAsync(beer, cancellationToken),
            await context.ReadTasteProfileAsync(beer, cancellationToken));
    }

    public async Task<IReadOnlyList<FriendBeer>> ReadLatestBeersAsync(
        MemberId member,
        CancellationToken cancellationToken) =>
        await FollowedBy(member)
            .Join(
                Collected,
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
            .Select(added => new FriendBeer(
                added.friend.Username,
                added.friend.BadgeColor,
                added.friend.Photo == null ? null : added.friend.Photo.Name,
                added.beer,
                added.collected.Formats
                    .Where(format => format.RemovedAt == null)
                    .OrderBy(format => format.AddedAt)
                    .Select(format => format.Format)
                    .First(),
                added.collected.Rating,
                added.collected.AddedAt,
                context.Additions.Any(addition =>
                    addition.MemberId == added.friend.Id
                    && addition.BeerId == added.beer.Id
                    && addition.Name != null)))
            .ToListAsync(cancellationToken);

    private async Task<BeerTotals> ReadTotalsAsync(BeerId beer, CancellationToken cancellationToken) =>
        new(await Collected
            .Where(collected => collected.BeerId == beer)
            .Select(collected => new BeerOpinion(collected.Rating, collected.IsLiked))
            .ToListAsync(cancellationToken));

    private IQueryable<Member> FollowedBy(MemberId member) =>
        context.Members.Where(candidate =>
            context.Follows.Any(follow => follow.FollowerId == member && follow.FollowedId == candidate.Id));

    private IQueryable<MemberSummary> Summarize(IQueryable<Member> members, MemberId reader) =>
        members.Select(member => new MemberSummary(
            member.Username,
            member.BadgeColor,
            member.Photo == null ? null : member.Photo.Name,
            Collected.Count(collected => collected.MemberId == member.Id),
            context.Follows.Any(follow => follow.FollowerId == reader && follow.FollowedId == member.Id)));
}
