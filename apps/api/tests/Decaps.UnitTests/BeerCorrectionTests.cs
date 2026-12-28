using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;

namespace Decaps.UnitTests;

public sealed class BeerCorrectionTests
{
    [Fact]
    public void Changes_the_field_that_was_wrong()
    {
        var beer = SampleBeers.Blonde;

        Apply(BeerField.Name, "La Factice Ambrée").Should().Be(beer with { Name = "La Factice Ambrée" });
        Apply(BeerField.Brand, "Pipeau").Should().Be(beer with { Brand = "Pipeau" });
        Apply(BeerField.Variant, "Ambrée").Should().Be(beer with { Variant = "Ambrée" });
        Apply(BeerField.Style, "paleAle").Should().Be(beer with { Style = BeerStyle.PaleAle });
        Apply(BeerField.Color, "amber").Should().Be(beer with { Color = BeerColor.Amber });
        Apply(BeerField.AlcoholByVolume, "6.5").Should().Be(beer with { AlcoholByVolume = 6.5m });
    }

    [Theory]
    [InlineData("0")]
    [InlineData("0.0")]
    public void Accepts_a_beer_without_alcohol(string strength)
    {
        Apply(BeerField.AlcoholByVolume, strength).AlcoholByVolume.Should().Be(0);
    }

    [Theory]
    [InlineData(BeerField.Name, "?")]
    [InlineData(BeerField.Brand, " ")]
    [InlineData(BeerField.Style, "3")]
    [InlineData(BeerField.Color, "purple")]
    [InlineData(BeerField.AlcoholByVolume, "6,5")]
    [InlineData(BeerField.AlcoholByVolume, "6.55")]
    [InlineData(BeerField.AlcoholByVolume, "101")]
    [InlineData(BeerField.AlcoholByVolume, "-1")]
    [InlineData(BeerField.Variant, null)]
    public void Refuses_a_value_that_the_field_cannot_hold(BeerField field, string? value)
    {
        BeerCorrection.TryCreate(field, value).Should().BeNull();
    }

    private static Beer Apply(BeerField field, string value) =>
        BeerCorrection.TryCreate(field, value)!.ApplyTo(SampleBeers.Blonde);
}
