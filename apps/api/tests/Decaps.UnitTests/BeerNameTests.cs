using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class BeerNameTests
{
    [Theory]
    [InlineData("Canular Cerise", "Canular Cerise")]
    [InlineData("  Canular \t  Cerise ", "Canular Cerise")]
    [InlineData("1664", "1664")]
    public void Keeps_the_name_without_its_extra_spaces(string typed, string kept)
    {
        BeerName.TryCreate(typed, out var name).Should().BeTrue();

        name.ToString().Should().Be(kept);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" a ")]
    [InlineData("!?-")]
    [InlineData("Canular\u0007Cerise")]
    [InlineData("Canular\u202ECerise")]
    [InlineData("Canular\u200BCerise")]
    [InlineData("Canular\uE000Cerise")]
    public void Refuses_what_cannot_name_a_beer(string? typed) =>
        BeerName.TryCreate(typed, out _).Should().BeFalse();

    [Fact]
    public void Refuses_a_name_too_long_for_a_label()
    {
        BeerName.TryCreate(new string('a', BeerName.MaximumLength), out _).Should().BeTrue();
        BeerName.TryCreate(new string('a', BeerName.MaximumLength + 1), out _).Should().BeFalse();
    }
}
