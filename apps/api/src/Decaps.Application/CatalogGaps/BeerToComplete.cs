using Decaps.Domain.Beers;

namespace Decaps.Application.CatalogGaps;

public sealed record BeerToComplete(
    Beer Beer,
    int MemberCount,
    DateTimeOffset? AddedAt,
    bool IsToCheck,
    bool IsToFind,
    bool HasUnknownFormat,
    bool HasBrewery,
    bool HasStory)
{
    public IReadOnlyList<BeerGap> FindGaps() =>
    [
        .. new (BeerGap Gap, bool IsMissing)[]
        {
            (BeerGap.Brand, Beer.Brand is null),
            (BeerGap.Variant, Beer.Variant is null),
            (BeerGap.Style, Beer.Style is null),
            (BeerGap.Color, Beer.Color is null),
            (BeerGap.AlcoholByVolume, Beer.AlcoholByVolume is null),
            (BeerGap.Format, HasUnknownFormat),
            (BeerGap.Photo, Beer.MainPhoto is null),
            (BeerGap.Brewery, !HasBrewery),
            (BeerGap.Story, !HasStory),
        }
        .Where(fact => fact.IsMissing)
        .Select(fact => fact.Gap),
    ];

    public IReadOnlyList<BeerGap> FindFillableGaps() =>
        [.. FindGaps().Where(gap => gap is not (BeerGap.Format or BeerGap.Photo))];

    public bool IsBlank => Beer is { Style: null, AlcoholByVolume: null } && !HasBrewery && !HasStory;
}
