using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record WorldRanksResponse(
    int? Beers,
    int? Formats,
    int? Level,
    int? Series,
    int? Breweries,
    int? Countries,
    int? Styles,
    int? Discoveries)
{
    public static WorldRanksResponse Of(MemberId member, WorldRanking ranking) => new(
        ranking.RankOf(member, LeaderboardStatistic.Beers),
        ranking.RankOf(member, LeaderboardStatistic.Formats),
        ranking.RankOf(member, LeaderboardStatistic.Level),
        ranking.RankOf(member, LeaderboardStatistic.Series),
        ranking.RankOf(member, LeaderboardStatistic.Breweries),
        ranking.RankOf(member, LeaderboardStatistic.Countries),
        ranking.RankOf(member, LeaderboardStatistic.Styles),
        ranking.RankOf(member, LeaderboardStatistic.Discoveries));
}
