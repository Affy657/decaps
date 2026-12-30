using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class WorldRankingTests
{
    [Fact]
    public void Follows_the_chosen_statistic()
    {
        var beers = MemberWith(beers: 9, formats: 9);
        var formats = MemberWith(beers: 3, formats: 12);
        var ranking = new WorldRanking([beers, formats]);

        ranking.PlacesAround(beers.Member, LeaderboardStatistic.Beers).Select(place => place.Member)
            .Should().Equal(beers.Member, formats.Member);
        ranking.PlacesAround(beers.Member, LeaderboardStatistic.Formats).Select(place => place.Member)
            .Should().Equal(formats.Member, beers.Member);
    }

    [Fact]
    public void Gives_the_same_rank_to_equal_members_and_keeps_their_order()
    {
        ScoredMember[] members = [MemberWith(beers: 2), MemberWith(beers: 5), MemberWith(beers: 2), MemberWith(beers: 1)];

        new WorldRanking(members).PlacesAround(members[0].Member, LeaderboardStatistic.Beers)
            .Should().Equal(
                new RankedMember(1, 1, members[1].Member),
                new RankedMember(2, 2, members[0].Member),
                new RankedMember(3, 2, members[2].Member),
                new RankedMember(4, 4, members[3].Member));
    }

    [Fact]
    public void Leaves_out_a_member_who_has_nothing_of_the_chosen_statistic()
    {
        var (without, with) = (MemberWith(beers: 4), MemberWith(beers: 1, formats: 1));
        var ranking = new WorldRanking([without, with]);

        ranking.PlacesAround(without.Member, LeaderboardStatistic.Formats).Should().ContainSingle()
            .Which.Member.Should().Be(with.Member);
        ranking.RankOf(without.Member, LeaderboardStatistic.Formats).Should().BeNull();
    }

    [Fact]
    public void Shows_the_first_hundred_then_a_far_member_between_their_neighbors()
    {
        var members = Enumerable.Range(0, 300).Select(place => MemberWith(beers: 1000 - place)).ToArray();

        var places = new WorldRanking(members).PlacesAround(members[199].Member, LeaderboardStatistic.Beers);

        places.Select(place => place.Place).Should().Equal([.. Enumerable.Range(1, 100), 199, 200, 201]);
    }

    [Fact]
    public void Shows_the_first_hundred_only_to_a_member_who_is_not_ranked()
    {
        var members = Enumerable.Range(0, 300).Select(place => MemberWith(beers: 1000 - place)).ToArray();

        new WorldRanking(members).PlacesAround(new MemberId(Guid.CreateVersion7()), LeaderboardStatistic.Beers)
            .Should().HaveCount(100);
    }

    [Fact]
    public void Tells_the_rank_of_a_member_in_a_statistic()
    {
        ScoredMember[] members = [MemberWith(beers: 5), MemberWith(beers: 5), MemberWith(beers: 1)];
        var ranking = new WorldRanking(members);

        ranking.RankOf(members[1].Member, LeaderboardStatistic.Beers).Should().Be(1);
        ranking.RankOf(members[2].Member, LeaderboardStatistic.Beers).Should().Be(3);
        ranking.RankOf(new MemberId(Guid.CreateVersion7()), LeaderboardStatistic.Beers).Should().BeNull();
    }

    [Theory]
    [InlineData(LeaderboardStatistic.Beers, 1)]
    [InlineData(LeaderboardStatistic.Formats, 2)]
    [InlineData(LeaderboardStatistic.Level, 3)]
    [InlineData(LeaderboardStatistic.Series, 4)]
    [InlineData(LeaderboardStatistic.Breweries, 5)]
    [InlineData(LeaderboardStatistic.Countries, 6)]
    [InlineData(LeaderboardStatistic.Styles, 7)]
    [InlineData(LeaderboardStatistic.Discoveries, 8)]
    public void Reads_each_statistic_in_its_own_score(LeaderboardStatistic statistic, int expected) =>
        new Scores(1, 2, 3, 4, 5, 6, 7, 8).Of(statistic).Should().Be(expected);

    private static ScoredMember MemberWith(int beers, int formats = 0) =>
        new(new MemberId(Guid.CreateVersion7()), new Scores(beers, formats, 0, 0, 0, 0, 0, 0));
}
