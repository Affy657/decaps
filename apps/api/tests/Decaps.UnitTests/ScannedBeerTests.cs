using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class ScannedBeerTests
{
    private static readonly Beer Ipa = new()
    {
        Id = new BeerId(new Guid("019b4f00-0000-7000-8000-000000000001")),
        Name = "Houblon Fictif IPA",
        Brand = "Houblon Fictif",
        Variant = string.Empty,
        Style = BeerStyle.Lager,
        Color = BeerColor.Blonde,
        DefaultContainer = BeerContainer.Bottle25,
        LabelColor = "#f4e7c8",
        CapColor = "#5a1520",
    };

    [Fact]
    public void Uses_the_format_of_the_code()
    {
        var scanned = ScannedBeer.From(Ipa, CodeOf(BeerContainer.Can50, 50));

        scanned.Container.Should().Be(BeerContainer.Can50);
        scanned.VolumeCentiliters.Should().Be(50);
    }

    [Fact]
    public void Falls_back_on_the_default_format_of_the_beer()
    {
        var scanned = ScannedBeer.From(Ipa, CodeOf(null, null));

        scanned.Container.Should().Be(BeerContainer.Bottle25);
        scanned.VolumeCentiliters.Should().BeNull();
    }

    private static BeerCode CodeOf(BeerContainer? container, decimal? volume)
    {
        Gtin.TryCreate("02000000000015", out var gtin);
        return new BeerCode
        {
            Gtin = gtin,
            BeerId = Ipa.Id,
            Container = container,
            VolumeCentiliters = volume,
        };
    }
}
