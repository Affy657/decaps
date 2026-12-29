using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Extras;
using Decaps.Domain.Series;

namespace Decaps.Seed;

internal sealed record CatalogStory(string French, string English);

internal sealed record CatalogCoordinates(decimal Latitude, decimal Longitude);

internal sealed record CatalogBrewery(
    string Id,
    string Name,
    Country Country,
    string? City = null,
    int? FoundedIn = null,
    CatalogStory? Story = null,
    CatalogCoordinates? Coordinates = null);

internal sealed record CatalogBeer(
    string Id,
    string Name,
    string Brand,
    string Variant,
    BeerStyle? Style,
    BeerColor Color,
    decimal? AlcoholByVolume,
    string? Brewery = null,
    CatalogStory? Story = null);

internal sealed record CatalogCode(
    string Gtin,
    string? Beer = null,
    BeerFormat? Format = null,
    decimal? VolumeCentiliters = null,
    bool Pack = false);

internal sealed record CatalogExtra(
    string Id,
    string Name,
    ExtraFamily Family,
    BeerFormat Format,
    IReadOnlyList<string> Codes);

internal sealed record CatalogSeries(
    string Id,
    SeriesCategory Category,
    CatalogStory Title,
    IReadOnlyList<string> Beers,
    CatalogStory? Story = null);
