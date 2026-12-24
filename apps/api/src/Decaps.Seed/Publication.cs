using Decaps.Domain.Beers;

namespace Decaps.Seed;

internal sealed record Publication(
    IReadOnlyList<CompletedBeer> Beers,
    IReadOnlyList<CompletedCode> Codes,
    IReadOnlyList<PreparedPhoto> Photos,
    IReadOnlyList<Duplicate> Duplicates,
    IReadOnlyList<Guid> Approved,
    IReadOnlyList<Guid> Rejected);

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

internal sealed record PreparedPhoto(Guid Beer, string Small, string Large);

internal sealed record Duplicate(Guid Beer, Guid Kept);
