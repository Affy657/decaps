using AwesomeAssertions;
using Decaps.Domain.Additions;

namespace Decaps.UnitTests;

public sealed class BeerLabelTests
{
    [Fact]
    public void Keeps_what_was_read()
    {
        var label = BeerLabel.TryCreate(" Original ", "8.6", " Pays-Bas ");

        label!.Variant!.Value.Value.Should().Be("Original");
        label.AlcoholByVolume.Should().Be(8.6m);
        label.Origin!.Value.Value.Should().Be("Pays-Bas");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("  ")]
    public void Is_blank_when_nothing_was_read(string? nothing) =>
        BeerLabel.TryCreate(nothing, nothing, nothing).Should().Be(BeerLabel.Blank);

    [Fact]
    public void Tells_a_beer_without_alcohol_from_an_unknown_strength() =>
        BeerLabel.TryCreate(variant: null, "0", origin: null)!.AlcoholByVolume.Should().Be(0);

    [Theory]
    [InlineData("alcohol")]
    [InlineData("8,6")]
    [InlineData("101")]
    [InlineData("5.55")]
    public void Refuses_a_strength_that_no_label_shows(string strength) =>
        BeerLabel.TryCreate(variant: null, strength, origin: null).Should().BeNull();

    [Fact]
    public void Refuses_a_text_longer_than_its_field()
    {
        var longest = new string('a', BeerLabel.LongestText);

        BeerLabel.TryCreate(longest, alcoholByVolume: null, longest).Should().NotBeNull();
        BeerLabel.TryCreate(longest + "a", alcoholByVolume: null, origin: null).Should().BeNull();
        BeerLabel.TryCreate(variant: null, alcoholByVolume: null, longest + "a").Should().BeNull();
    }
}
