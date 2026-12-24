using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class BeerTextTests
{
    [Fact]
    public void Trims_what_was_typed()
    {
        BeerText.TryCreate("  La Factice ", out var text).Should().BeTrue();

        text.Value.Should().Be("La Factice");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("La\nFactice")]
    public void Refuses_an_empty_or_broken_text(string? candidate)
    {
        BeerText.TryCreate(candidate, out _).Should().BeFalse();
    }

    [Fact]
    public void Holds_in_the_catalog()
    {
        BeerText.TryCreate(new string('a', BeerText.MaximumLength), out _).Should().BeTrue();
        BeerText.TryCreate(new string('a', BeerText.MaximumLength + 1), out _).Should().BeFalse();
    }
}
