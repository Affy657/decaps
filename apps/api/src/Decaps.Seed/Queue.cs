using Decaps.Domain.Additions;
using Decaps.Domain.Beers;

namespace Decaps.Seed;

internal sealed record Queue(
    IReadOnlyList<QueuedAddition> Additions,
    IReadOnlyList<DescribedBrewery> Breweries,
    IReadOnlyList<QueuedBeer> Beers);

internal sealed record QueuedAddition(
    Guid Id,
    AdditionKind Kind,
    Guid Beer,
    string Gtin,
    string? TypedName,
    string? Origin,
    BeerFormat Format,
    string? Photo,
    string? BackPhoto);

internal sealed record QueuedBeer(
    Guid Id,
    string Name,
    string? Brand,
    string? Variant,
    BeerStyle? Style,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    IReadOnlyList<BeerFormat> PhotographedFormats,
    Guid? Brewery,
    CatalogStory? Story,
    IReadOnlyList<QueuedCode> Codes);

internal sealed record QueuedCode(string Gtin, bool Pack, BeerFormat? Format, decimal? VolumeCentiliters);
