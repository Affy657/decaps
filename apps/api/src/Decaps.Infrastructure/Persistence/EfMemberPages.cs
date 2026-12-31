using Decaps.Application.Beers;
using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfMemberPages(DecapsDbContext context) : IMemberPages
{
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
        var favorites = await context.OwnedBeers()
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
        var ratings = await context.OwnedBeers()
            .Where(collected => collected.MemberId == member.Id && collected.Rating != null)
            .Select(collected => collected.Rating)
            .ToListAsync(cancellationToken);
        var commonBeerCount = await context.OwnedBeers().CountAsync(
            collected => collected.MemberId == member.Id
                && context.OwnedBeers().Any(own => own.MemberId == reader && own.BeerId == collected.BeerId),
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
        await context.FindShownAsync(reader, username, cancellationToken) is { } member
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
}
