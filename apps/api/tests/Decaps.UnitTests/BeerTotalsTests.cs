using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class BeerTotalsTests
{
    [Fact]
    public void Counts_the_members_the_ratings_and_the_hearts()
    {
        var totals = new BeerTotals([Opinion(4), Opinion(3.5m, isLiked: true), Opinion(stars: null, isLiked: true)]);

        totals.Should().BeEquivalentTo(new { MemberCount = 3, RatingCount = 2, LikeCount = 2 });
    }

    [Fact]
    public void Averages_the_ratings_given_and_rounds_to_one_decimal() =>
        new BeerTotals([Opinion(4), Opinion(4.5m), Opinion(stars: null)])
            .AverageRating.Should().Be(4.3m, "4.25 is rounded up");

    [Fact]
    public void Has_no_average_before_the_first_rating() =>
        new BeerTotals([Opinion(stars: null)]).AverageRating.Should().BeNull();

    [Fact]
    public void Keeps_the_hearts_to_itself_while_too_few_members_have_the_beer() =>
        new BeerTotals([Opinion(4, isLiked: true), Opinion(stars: null)]).LikeCount.Should().BeNull();

    [Theory]
    [InlineData(2, null)]
    [InlineData(3, 4.0)]
    public void Shows_visitors_an_average_only_when_it_is_nobody_in_particular(int ratings, double? expected)
    {
        var totals = new BeerTotals([.. Enumerable.Repeat(Opinion(4), ratings), Opinion(stars: null)]);

        totals.AverageRatingForVisitors.Should().Be((decimal?)expected);
        totals.AverageRating.Should().Be(4);
    }

    private static BeerOpinion Opinion(decimal? stars, bool isLiked = false)
    {
        Rating? rating = null;
        if (stars is { } given)
        {
            Rating.TryCreate(given, out var known).Should().BeTrue();
            rating = known;
        }

        return new BeerOpinion(rating, isLiked);
    }
}
