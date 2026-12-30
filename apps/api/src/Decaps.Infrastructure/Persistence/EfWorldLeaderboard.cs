using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfWorldLeaderboard(DecapsDbContext context) : IWorldLeaderboard
{
    private const int FirstPlaces = 100;

    private const string PlacesToShow =
        """
        WITH counted AS (
            SELECT member_id, count(DISTINCT beer_id)::int AS beers
            FROM collection_formats
            WHERE removed_at IS NULL
            GROUP BY member_id),
        placed AS (
            SELECT
                members.id AS member_id,
                rank() OVER (ORDER BY counted.beers DESC)::int AS rank,
                row_number() OVER (ORDER BY counted.beers DESC, members.username_key)::int AS place
            FROM counted
            JOIN members ON members.id = counted.member_id
            WHERE members.suspended_at IS NULL
                AND members.is_in_world_leaderboard
                AND NOT EXISTS (
                    SELECT FROM blocks
                    WHERE (blocker_id = {0} AND blocked_id = members.id)
                        OR (blocker_id = members.id AND blocked_id = {0})))
        SELECT member_id, rank, place
        FROM placed
        WHERE place <= {1}
            OR abs(place - (SELECT own.place FROM placed AS own WHERE own.member_id = {0})) <= 1
        """;

    public async Task<IReadOnlyList<WorldPlace>> ReadAsync(MemberId reader, CancellationToken cancellationToken)
    {
        var places = await context.Database
            .SqlQueryRaw<PlaceToShow>(PlacesToShow, reader.Value, FirstPlaces)
            .ToListAsync(cancellationToken);
        var ids = places.ConvertAll(place => new MemberId(place.MemberId));
        var piles = await context.ReadPilesAsync(
            context.ShownMembersFor(reader).Where(member => ids.Contains(member.Id)),
            reader,
            cancellationToken);
        var pileOf = piles.ToDictionary(owned => owned.Owner.Value, owned => owned.Pile);
        return
        [
            .. places
                .Where(place => pileOf.ContainsKey(place.MemberId))
                .OrderBy(place => place.Place)
                .Select(place => new WorldPlace(place.Place, place.Rank, pileOf[place.MemberId])),
        ];
    }

    private sealed record PlaceToShow(Guid MemberId, int Rank, int Place);
}
