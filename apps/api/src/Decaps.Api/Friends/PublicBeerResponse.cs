using Decaps.Api.Photos;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.Friends;

public sealed record PublicBeerResponse(
    string Name,
    BeerStyle? Style,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    CatalogPhotoResponse? CatalogPhoto,
    IReadOnlyList<BeerFormat> Formats,
    BeerTotalsResponse Totals)
{
    public static PublicBeerResponse From(PublicBeer shown) => new(
        shown.Beer.Name,
        shown.Beer.Style,
        shown.Beer.Color,
        shown.Beer.AlcoholByVolume,
        CatalogPhotoResponse.From(shown.Beer.Photo),
        shown.Formats,
        BeerTotalsResponse.ForVisitors(shown.Totals));
}
