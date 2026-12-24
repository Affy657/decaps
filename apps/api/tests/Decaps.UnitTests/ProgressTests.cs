using AwesomeAssertions;
using Decaps.Domain.Additions;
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
        Progress.From(beers, formats, CatalogHelp.None).Experience.Should().Be(expected);
    }

    [Fact]
    public void Earns_more_for_a_beer_missing_from_the_catalog_than_for_a_code_or_a_correction()
    {
        Progress.From(1, 1, new CatalogHelp(NewBeers: 1, NewCodes: 2, Corrections: 3)).Experience.Should().Be(10 + 20 + 10 + 15);
    }

    [Theory]
    [InlineData(0, 0)]
    [InlineData(1, 1)]
    [InlineData(2, 1)]
    [InlineData(3, 2)]
    [InlineData(54, 9)]
    [InlineData(55, 10)]
    [InlineData(209, 19)]
    [InlineData(210, 20)]
    public void Asks_ten_more_for_each_level_than_for_the_previous_one(int beers, int expected)
    {
        Progress.From(beers, beers, CatalogHelp.None).Level.Should().Be(expected);
    }

    [Theory]
    [InlineData(0, 0, 10, 0)]
    [InlineData(1, 1, 20, 0)]
    [InlineData(2, 2, 10, 0.5)]
    [InlineData(47, 61, 10, 0.9)]
    public void Tells_what_is_left_before_the_next_level(int beers, int formats, int remaining, double ratio)
    {
        var progress = Progress.From(beers, formats, CatalogHelp.None);

        progress.RemainingExperience.Should().Be(remaining);
        progress.LevelProgress.Should().BeApproximately(ratio, 0.0001);
    }
}
