using Decaps.Domain.Beers;

namespace Decaps.Seed;

internal sealed record CatalogBeer(
    string Id,
    string Name,
    string Brand,
    string Variant,
    BeerStyle? Style,
    BeerColor Color,
    decimal? AlcoholByVolume);

internal sealed record CatalogCode(
    string Gtin,
    string? Beer = null,
    BeerFormat? Format = null,
    decimal? VolumeCentiliters = null,
    bool Pack = false);
