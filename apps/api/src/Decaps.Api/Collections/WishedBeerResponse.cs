using Decaps.Api.Photos;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;

namespace Decaps.Api.Collections;

public sealed record WishedBeerResponse(
    Guid Id,
    string? Name,
    BeerColor? Color,
    BeerFormat? Format,
    CatalogPhotoResponse? CatalogPhoto,
    bool IsToFind)
{
    public static WishedBeerResponse From(WishedBeer wished) => new(
        wished.Beer.Id.Value,
        wished.Beer.Described?.Name,
        wished.Color,
        wished.Format,
        CatalogPhotoResponse.Of(wished.Beer.Described, wished.Format),
        wished.IsToFind);
}
