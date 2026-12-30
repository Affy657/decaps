using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Extras;
using Decaps.Domain.Series;

namespace Decaps.Seed;

internal static class CatalogMapper
{
    public static Beer ToBeer(CatalogBeer beer) => new()
    {
        Id = CatalogIdentifier.Of(beer.Id),
        Name = beer.Name,
        Brand = beer.Brand,
        Variant = beer.Variant,
        Style = beer.Style,
        Color = beer.Color,
        AlcoholByVolume = beer.AlcoholByVolume,
    };

    public static Brewery ToBrewery(CatalogBrewery brewery) =>
        Brewery.Describe(
            CatalogIdentifier.OfBrewery(brewery.Id),
            brewery.Name,
            brewery.Country,
            brewery.City,
            brewery.FoundedIn,
            ToStory(brewery.Story, brewery.Id),
            ToCoordinates(brewery.Coordinates, brewery.Id))
        ?? throw new InvalidDataException($"Invalid brewery: {brewery.Id}");

    public static BeerSeries ToSeries(CatalogSeries series, DateTimeOffset at) =>
        (SeriesTitle.Name(series.Title.French, series.Title.English) is { } title
            ? BeerSeries.Compose(
                CatalogIdentifier.OfSeries(series.Id),
                series.Category,
                title,
                ToStory(series.Story, series.Id),
                [.. series.Beers.Select(CatalogIdentifier.Of)],
                at)
            : null)
        ?? throw new InvalidDataException($"Invalid series: {series.Id}");

    public static BeerInfo ToInfo(CatalogBeer beer) => new()
    {
        BeerId = CatalogIdentifier.Of(beer.Id),
        BreweryId = beer.Brewery is null ? null : CatalogIdentifier.OfBrewery(beer.Brewery),
        Story = ToStory(beer.Story, beer.Id),
    };

    public static Story? ToStory(CatalogStory? story, object subject) =>
        story is null
            ? null
            : Story.Tell(story.French, story.English) ?? throw new InvalidDataException($"Invalid story: {subject}");

    public static Coordinates? ToCoordinates(CatalogCoordinates? coordinates, object subject) =>
        coordinates is null
            ? null
            : Coordinates.Of(coordinates.Latitude, coordinates.Longitude)
                ?? throw new InvalidDataException($"Invalid coordinates: {subject}");

    public static BeerCode ToBeerCode(CatalogCode code)
    {
        var gtin = ToGtin(code.Gtin);
        var beer = code.Beer is null ? (BeerId?)null : CatalogIdentifier.Of(code.Beer);
        if (code.Pack)
        {
            return code is { Format: null, VolumeCentiliters: null }
                ? BeerCode.OfPack(gtin, beer)
                : throw new InvalidDataException($"A pack has no format: {gtin}");
        }

        return beer is null
            ? throw new InvalidDataException($"Code without a beer: {gtin}")
            : BeerCode.Of(gtin, beer.Value, code.Format, code.VolumeCentiliters);
    }

    public static Extra ToExtra(CatalogExtra extra) => new()
    {
        Id = CatalogIdentifier.OfExtra(extra.Id),
        Name = BeerText.TryCreate(extra.Name, out var name)
            ? name
            : throw new InvalidDataException($"Invalid extra: {extra.Id}"),
        Family = extra.Family,
        Format = extra.Format,
    };

    public static IEnumerable<ExtraCode> ToExtraCodes(CatalogExtra extra) =>
        extra.Codes.Select(code => new ExtraCode(ToGtin(code), CatalogIdentifier.OfExtra(extra.Id)));

    private static Gtin ToGtin(string code) =>
        Gtin.TryCreate(code, out var gtin) ? gtin : throw new InvalidDataException($"Invalid GTIN: {code}");
}
