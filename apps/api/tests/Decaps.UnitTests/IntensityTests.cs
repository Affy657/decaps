using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class IntensityTests
{
    [Theory]
    [InlineData(1)]
    [InlineData(5)]
    public void Accepts_whole_levels_from_one_to_five(int level)
    {
        Intensity.TryCreate(level, out var intensity).Should().BeTrue();

        intensity.Level.Should().Be(level);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(0)]
    [InlineData(6)]
    public void Rejects_anything_else(int level)
    {
        Intensity.TryCreate(level, out _).Should().BeFalse();
    }
}
