using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Seed;

internal sealed record Publication(
    IReadOnlyList<DescribedBrewery> Breweries,
    IReadOnlyList<CompletedBeer> Beers,
    IReadOnlyList<ToldBeer> Infos,
    IReadOnlyList<CompletedCode> Codes,
    IReadOnlyList<PreparedPhoto> Photos,
    IReadOnlyList<PreparedLogo> Logos,
    IReadOnlyList<Duplicate> Duplicates,
    IReadOnlyList<Guid> Approved,
    IReadOnlyList<Guid> Rejected,
    IReadOnlyList<PoorPhoto> Retakes);

internal sealed record DescribedBrewery(
    Guid Id,
    string Name,
    Country Country,
    string? City,
    int? FoundedIn,
    CatalogStory? Story,
    CatalogCoordinates? Coordinates = null);

internal sealed record ToldBeer(Guid Beer, Guid? Brewery, CatalogStory? Story);

internal sealed record CompletedBeer(
    Guid Id,
    string Name,
    string Brand,
    string Variant,
    BeerStyle? Style,
    BeerColor Color,
    decimal? AlcoholByVolume);

internal sealed record CompletedCode(
    string Gtin,
    Guid? Beer,
    BeerFormat? Format,
    decimal? VolumeCentiliters,
    bool Pack = false);

internal sealed record PreparedPhoto(Guid Beer, BeerFormat Format, string Small, string Large);

internal sealed record PoorPhoto(Guid Beer, BeerFormat Format);

internal sealed record PreparedLogo(Guid Brewery, string File);

internal sealed record Duplicate(Guid Beer, Guid Kept);
