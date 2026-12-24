using AwesomeAssertions;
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
        Progress.From(beers, formats).Experience.Should().Be(expected);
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
        Progress.From(beers, beers).Level.Should().Be(expected);
    }

    [Theory]
    [InlineData(0, 0, 10, 0)]
    [InlineData(1, 1, 20, 0)]
    [InlineData(2, 2, 10, 0.5)]
    [InlineData(47, 61, 10, 0.9)]
    public void Tells_what_is_left_before_the_next_level(int beers, int formats, int remaining, double ratio)
    {
        var progress = Progress.From(beers, formats);

        progress.RemainingExperience.Should().Be(remaining);
        progress.LevelProgress.Should().BeApproximately(ratio, 0.0001);
    }
}
