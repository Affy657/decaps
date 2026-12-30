namespace Decaps.Application.Friends;

public sealed record Scores(
    int Beers,
    int Formats,
    int Level,
    int Series,
    int Breweries,
    int Countries,
    int Styles,
    int Discoveries)
{
    public int Of(LeaderboardStatistic statistic) => statistic switch
    {
        LeaderboardStatistic.Beers => Beers,
        LeaderboardStatistic.Formats => Formats,
        LeaderboardStatistic.Level => Level,
        LeaderboardStatistic.Series => Series,
        LeaderboardStatistic.Breweries => Breweries,
        LeaderboardStatistic.Countries => Countries,
        LeaderboardStatistic.Styles => Styles,
        LeaderboardStatistic.Discoveries => Discoveries,
        _ => throw new ArgumentOutOfRangeException(nameof(statistic), statistic, "It has no score."),
    };
}
