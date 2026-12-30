using Decaps.Application.Beers;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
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

    public Task<MemberId?> FindAsync(MemberId reader, Username username, CancellationToken cancellationToken) =>
        context.MembersNamedFor(reader, username).Select(member => (MemberId?)member.Id).SingleOrDefaultAsync(cancellationToken);

    public Task<bool> TryAddAsync(Follow follow, CancellationToken cancellationToken) =>
        context.WithBothLockedAsync(
            follow.FollowerId,
            follow.FollowedId,
            async cancelled =>
            {
                if (await context.BlocksBetween(follow.FollowerId, follow.FollowedId).AnyAsync(cancelled))
                {
                    return false;
                }

                context.Follows.Add(follow);
                return await context.TrySaveChangesAsync(cancelled);
            },
            cancellationToken);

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
            .WhereShownTo(reader, context)
            .Where(member => member.Id != reader)
            .OrderBy(member => EF.Property<string>(member, MemberConfiguration.UsernameKey))
            .Take(SearchLimit);
        return await SummarizeAsync(members, reader, cancellationToken);
    }

    public async Task<IReadOnlyList<MemberSummary>> ReadFollowingAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var followed = FollowedBy(member)
            .OrderByDescending(candidate => Collected.Count(collected => collected.MemberId == candidate.Id))
            .ThenBy(candidate => EF.Property<string>(candidate, MemberConfiguration.UsernameKey));
        return await SummarizeAsync(followed, member, cancellationToken);
    }

    public async Task<IReadOnlyList<MemberSummary>> ReadFollowersAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var followers = context.Follows
            .Where(follow => follow.FollowedId == member)
            .OrderByDescending(follow => follow.Since)
            .Join(context.ShownMembersFor(member), follow => follow.FollowerId, candidate => candidate.Id, (_, candidate) => candidate);
        return await SummarizeAsync(followers, member, cancellationToken);
    }

    public async Task<IReadOnlyList<MemberSummary>> ReadBlockedAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var blocked = context.ShownMembers()
            .Where(candidate => context.Blocks.Any(block =>
                block.BlockerId == member && block.BlockedId == candidate.Id))
            .OrderBy(candidate => EF.Property<string>(candidate, MemberConfiguration.UsernameKey));
        return await SummarizeAsync(blocked, member, cancellationToken);
    }

    public async Task<MemberProfile?> ReadProfileAsync(
        MemberId reader,
        Username username,
        CancellationToken cancellationToken)
    {
        if (await context.MembersNamedFor(reader, username).AsNoTracking().SingleOrDefaultAsync(cancellationToken) is not { } member)
        {
            return null;
        }

        var isFollowed = await context.Follows.AnyAsync(
            follow => follow.FollowerId == reader && follow.FollowedId == member.Id,
            cancellationToken);
        var favorites = await Collected
            .Where(collected => collected.MemberId == member.Id && collected.FavoritePosition != null)
            .Join(
                context.Beers,
                collected => collected.BeerId,
                beer => beer.Id,
                (collected, beer) => new { collected, beer })
            .OrderBy(favorite => favorite.collected.FavoritePosition)
            .Select(favorite => new FavoriteBeer(
                SeenBeer.Of(favorite.beer, context.BeersHiddenFrom(reader).Any(hidden => hidden.Id == favorite.beer.Id)),
                favorite.collected.Formats
                    .Where(format => format.RemovedAt == null)
                    .OrderByDescending(format => format.Format == favorite.collected.FavoriteFormat)
                    .ThenBy(format => format.AddedAt)
                    .Select(format => format.Format)
                    .First()))
            .ToListAsync(cancellationToken);
        var ratings = await Collected
            .Where(collected => collected.MemberId == member.Id && collected.Rating != null)
            .Select(collected => collected.Rating)
            .ToListAsync(cancellationToken);
        var commonBeerCount = await Collected.CountAsync(
            collected => collected.MemberId == member.Id
                && Collected.Any(own => own.MemberId == reader && own.BeerId == collected.BeerId),
            cancellationToken);
        return new MemberProfile(
            member,
            isFollowed,
            favorites,
            (await context.ReadStatisticsAsync([member.Id], cancellationToken))[member.Id],
            ratings,
            commonBeerCount,
            await context.ExtrasShownTo(reader, member.Id).CountAsync(cancellationToken));
    }

    public async Task<IReadOnlyList<MemberExtra>?> ReadExtrasAsync(
        MemberId reader,
        Username username,
        CancellationToken cancellationToken) =>
        await FindAsync(reader, username, cancellationToken) is { } member
            ? await context.ExtrasShownTo(reader, member)
                .OrderByDescending(collected => collected.AddedAt)
                .Join(
                    context.Extras,
                    collected => collected.ExtraId,
                    extra => extra.Id,
                    (collected, extra) => new MemberExtra(extra, collected.AddedAt, collected.Rating))
                .AsNoTracking()
                .ToListAsync(cancellationToken)
            : null;

    public async Task<PublicProfile?> ReadPublicProfileAsync(Username username, CancellationToken cancellationToken)
    {
        if (await context.MembersNamed(username).AsNoTracking().SingleOrDefaultAsync(cancellationToken) is not { } member)
        {
            return null;
        }

        var statistics = (await context.ReadStatisticsAsync([member.Id], cancellationToken))[member.Id];
        return new PublicProfile(
            member.Username,
            member.BadgeColor,
            statistics.Progress.Tier,
            member.Language,
            statistics.BeerCount,
            statistics.FormatCount);
    }

    public async Task<IReadOnlyList<Pile>> ReadPilesByNameAsync(MemberId member, CancellationToken cancellationToken)
    {
        var owners = context.ShownMembersFor(member)
            .Where(candidate => candidate.Id == member
                || context.Follows.Any(follow => follow.FollowerId == member && follow.FollowedId == candidate.Id))
            .OrderBy(candidate => EF.Property<string>(candidate, MemberConfiguration.UsernameKey));
        var piles = await context.ReadPilesAsync(owners, member, cancellationToken);
        return [.. piles.Select(owned => owned.Pile)];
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
            .Select(owned => new
            {
                owned.friend.Id,
                Shown = new FriendWithBeer(
                    owned.friend.Username,
                    owned.friend.BadgeColor,
                    null,
                    owned.friend.Photo == null ? null : owned.friend.Photo.Name,
                    owned.collected.Formats
                        .Where(format => format.RemovedAt == null)
                        .OrderBy(format => format.AddedAt)
                        .Select(format => format.Format)
                        .ToList(),
                    owned.collected.Rating),
            })
            .ToListAsync(cancellationToken);
        var statistics = await context.ReadStatisticsAsync(friends.ConvertAll(friend => friend.Id), cancellationToken);
        return new BeerAmongFriends(
            described,
            friends.ConvertAll(friend => friend.Shown with { Tier = statistics[friend.Id].Progress.Tier }),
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
            await context.BeersToFind().AnyAsync(known => known.Id == beer, cancellationToken),
            formats,
            await ReadTotalsAsync(beer, cancellationToken),
            await context.ReadTasteProfileAsync(beer, cancellationToken));
    }

    public async Task<IReadOnlyList<FriendBeer>> ReadLatestBeersAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var latest = await FollowedBy(member)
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
            .Select(added => new
            {
                added.friend.Id,
                Shown = new FriendBeer(
                    added.friend.Username,
                    added.friend.BadgeColor,
                    null,
                    added.friend.Photo == null ? null : added.friend.Photo.Name,
                    SeenBeer.Of(added.beer, context.BeersHiddenFrom(member).Any(hidden => hidden.Id == added.beer.Id)),
                    added.collected.Formats
                        .Where(format => format.RemovedAt == null)
                        .OrderBy(format => format.AddedAt)
                        .Select(format => format.Format)
                        .First(),
                    added.collected.Rating,
                    added.collected.AddedAt,
                    added.collected.IsDiscovery || context.Additions.Any(addition =>
                        addition.MemberId == added.friend.Id
                        && addition.BeerId == added.beer.Id
                        && addition.Name != null),
                    new Cheers(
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
                            .ToList())),
            })
            .ToListAsync(cancellationToken);
        var friends = latest.Select(added => added.Id).Distinct().ToList();
        var statistics = await context.ReadStatisticsAsync(friends, cancellationToken);
        var tiers = statistics.ToDictionary(friend => friend.Key, friend => friend.Value.Progress.Tier);
        return latest.ConvertAll(added => added.Shown with { Tier = tiers[added.Id] });
    }

    private async Task<IReadOnlyList<Username>> ReadOwnCheersAsync(
        MemberId member,
        BeerId beer,
        CancellationToken cancellationToken) =>
        await Collected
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
        new(await Collected
            .Where(collected => collected.BeerId == beer)
            .Select(collected => new BeerOpinion(collected.Rating, collected.IsLiked))
            .ToListAsync(cancellationToken));

    private IQueryable<Member> FollowedBy(MemberId member) =>
        context.ShownMembersFor(member).Where(candidate =>
            context.Follows.Any(follow => follow.FollowerId == member && follow.FollowedId == candidate.Id));

    private async Task<IReadOnlyList<MemberSummary>> SummarizeAsync(
        IQueryable<Member> members,
        MemberId reader,
        CancellationToken cancellationToken)
    {
        var shown = await members
            .Select(member => new
            {
                member.Id,
                member.Username,
                member.BadgeColor,
                Photo = member.Photo == null ? (PhotoName?)null : member.Photo.Name,
                IsFollowed = context.Follows.Any(follow =>
                    follow.FollowerId == reader && follow.FollowedId == member.Id),
            })
            .ToListAsync(cancellationToken);
        var statistics = await context.ReadStatisticsAsync(shown.ConvertAll(member => member.Id), cancellationToken);
        return shown.ConvertAll(member => new MemberSummary(
            member.Username,
            member.BadgeColor,
            statistics[member.Id].Progress.Tier,
            member.Photo,
            statistics[member.Id].BeerCount,
            member.IsFollowed));
    }
}
