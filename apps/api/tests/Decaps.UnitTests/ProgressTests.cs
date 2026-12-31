using AwesomeAssertions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.UnitTests;

public sealed class ProgressTests
{
    [Theory]
    [InlineData(0, 0, 0)]
    [InlineData(1, 1, 10)]
    [InlineData(1, 3, 20)]
    [InlineData(47, 61, 540)]
    public void Earns_ten_for_a_beer_and_five_for_each_other_format(int beers, int formats, int expected)
    {
        Progress.From(beers, formats, FirstTimes.None, CatalogHelp.None).Experience.Should().Be(expected);
    }

    [Fact]
    public void Earns_five_for_each_help_to_the_catalog()
    {
        Progress.From(1, 1, FirstTimes.None, new CatalogHelp(NewBeers: 1, NewCodes: 2, Photos: 1, Corrections: 3)).Experience.Should().Be(10 + 5 + 10 + 5 + 15);
    }

    [Fact]
    public void Earns_more_for_a_first_color_a_first_style_and_a_new_brand()
    {
        var firstTimes = new FirstTimes([BeerColor.Black], [BeerStyle.Stout], BrandCount: 2);

        Progress.From(2, 2, firstTimes, CatalogHelp.None).Experience.Should().Be(20 + 5 + 5 + 10);
    }

    [Theory]
    [InlineData(0, 0)]
    [InlineData(1, 1)]
    [InlineData(3, 1)]
    [InlineData(4, 2)]
    [InlineData(77, 9)]
    [InlineData(78, 10)]
    [InlineData(304, 19)]
    [InlineData(305, 20)]
    public void Asks_fifteen_more_for_each_level_than_for_the_previous_one(int beers, int expected)
    {
        Progress.From(beers, beers, FirstTimes.None, CatalogHelp.None).Level.Should().Be(expected);
    }

    [Theory]
    [InlineData(0, 0, 10, 0)]
    [InlineData(1, 1, 25, 0)]
    [InlineData(3, 3, 5, 0.8)]
    [InlineData(47, 61, 90, 0.3077)]
    public void Tells_what_is_left_before_the_next_level(int beers, int formats, int remaining, double ratio)
    {
        var progress = Progress.From(beers, formats, FirstTimes.None, CatalogHelp.None);

        progress.RemainingExperience.Should().Be(remaining);
        progress.LevelProgress.Should().BeApproximately(ratio, 0.0001);
    }

    [Theory]
    [InlineData(7, null)]
    [InlineData(8, Tier.Copper)]
    [InlineData(28, Tier.Copper)]
    [InlineData(29, Tier.Silver)]
    [InlineData(78, Tier.Gold)]
    [InlineData(173, Tier.Ruby)]
    [InlineData(305, Tier.Emerald)]
    [InlineData(683, Tier.Brewer)]
    [InlineData(900, Tier.Brewer)]
    public void Reaches_a_tier_at_some_levels(int beers, Tier? expected)
    {
        ProgressOf(beers).Tier.Should().Be(expected);
    }

    [Fact]
    public void Tells_what_is_left_before_each_tier()
    {
        var progress = ProgressOf(35);

        TierStep.All.Select(step => (step.Tier, step.Level, progress.RemainingExperienceBefore(step)))
            .Should().Equal(
                (Tier.Copper, 3, 0),
                (Tier.Silver, 6, 0),
                (Tier.Gold, 10, 425),
                (Tier.Ruby, 15, 1375),
                (Tier.Emerald, 20, 2700),
                (Tier.Brewer, 30, 6475));
    }

    [Theory]
    [InlineData(7, 10, null)]
    [InlineData(8, 10, Tier.Copper)]
    [InlineData(9, 10, null)]
    [InlineData(9, 25, Tier.Copper)]
    public void Tells_the_tier_that_the_last_experience_gave(int beers, int earned, Tier? expected)
    {
        ProgressOf(beers).TierGainedWith(earned).Should().Be(expected);
    }

    [Fact]
    public void Goes_back_to_what_it_was_before_an_experience()
    {
        ProgressOf(9).Before(20).Should().Be(ProgressOf(7));
    }

    [Fact]
    public void Never_goes_back_below_nothing()
    {
        ProgressOf(1).Before(25).Should().Be(ProgressOf(0));
    }

    private static Progress ProgressOf(int beers) => Progress.From(beers, beers, FirstTimes.None, CatalogHelp.None);
}
