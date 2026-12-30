using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class WorldRanking(IReadOnlyList<ScoredMember> membersByName)
{
    private const int FirstPlaces = 100;

    public IReadOnlyList<RankedMember> PlacesAround(MemberId reader, LeaderboardStatistic statistic)
    {
        var places = Rank(statistic);
        var own = places.Find(ranked => ranked.Member == reader);
        return places.FindAll(ranked =>
            ranked.Place <= FirstPlaces || Math.Abs(ranked.Place - (own?.Place ?? 0)) <= 1);
    }

    public int? RankOf(MemberId member, LeaderboardStatistic statistic) =>
        Rank(statistic).Find(ranked => ranked.Member == member)?.Rank;

    private List<RankedMember> Rank(LeaderboardStatistic statistic)
    {
        var scored = membersByName
            .Where(member => member.Scores.Of(statistic) > 0)
            .OrderByDescending(member => member.Scores.Of(statistic));
        var places = new List<RankedMember>();
        var (rank, score) = (0, 0);
        foreach (var member in scored)
        {
            var place = places.Count + 1;
            (rank, score) = member.Scores.Of(statistic) == score ? (rank, score) : (place, member.Scores.Of(statistic));
            places.Add(new RankedMember(place, rank, member.Member));
        }

        return places;
    }
}
