using Decaps.Api.Photos;
using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record ScannedBeerResponse(
    Guid Id,
    string Name,
    string? Brand,
    string? Variant,
    BeerStyle? Style,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    BeerFormat? Format,
    decimal? VolumeCentiliters,
    CatalogPhotoResponse? CatalogPhoto)
{
    public static ScannedBeerResponse From(ScannedBeer scanned) => new(
        scanned.Beer.Id.Value,
        scanned.Beer.Name,
        scanned.Beer.Brand,
        scanned.Beer.Variant,
        scanned.Beer.Style,
        scanned.Beer.Color,
        scanned.Beer.AlcoholByVolume,
        scanned.Format,
        scanned.VolumeCentiliters,
        scanned.Format is { } format
            ? CatalogPhotoResponse.Of(scanned.Beer, format)
            : CatalogPhotoResponse.Of(scanned.Beer));
}
