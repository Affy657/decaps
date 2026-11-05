using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class RatingTests
{
    [Theory]
    [InlineData(0.5)]
    [InlineData(1)]
    [InlineData(3.5)]
    [InlineData(5)]
    public void Accepts_half_stars_from_half_a_star_to_five(double stars)
    {
        Rating.TryCreate((decimal)stars, out var rating).Should().BeTrue();

        rating.Stars.Should().Be((decimal)stars);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-0.5)]
    [InlineData(5.5)]
    [InlineData(3.2)]
    public void Rejects_anything_else(double stars)
    {
        Rating.TryCreate((decimal)stars, out _).Should().BeFalse();
    }
}
