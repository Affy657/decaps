using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class ReadWorldLeaderboard(IWorldLeaderboard world)
{
    public async Task<IReadOnlyList<WorldPlace>> ExecuteAsync(
        MemberId reader,
        LeaderboardStatistic statistic,
        CancellationToken cancellationToken)
    {
        var ranking = await world.ReadRankingAsync(reader, cancellationToken);
        var places = ranking.PlacesAround(reader, statistic);
        var piles = await world.ReadPilesAsync(reader, [.. places.Select(place => place.Member)], cancellationToken);
        return
        [
            .. places
                .Where(place => piles.ContainsKey(place.Member))
                .Select(place => new WorldPlace(place.Place, place.Rank, piles[place.Member])),
        ];
    }
}
