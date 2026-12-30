using Decaps.Api.Photos;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record ShownBeerResponse(
    Guid Id,
    string Name,
    BeerColor? Color,
    BeerFormat? Format,
    CatalogPhotoResponse? CatalogPhoto,
    bool IsToFind)
{
    public static ShownBeerResponse From(ShownBeer shown) => new(
        shown.Beer.Id.Value,
        shown.Beer.Name,
        shown.Facts.Color,
        shown.Format,
        CatalogPhotoResponse.Of(shown.Beer, shown.Format),
        shown.IsToFind);
}
