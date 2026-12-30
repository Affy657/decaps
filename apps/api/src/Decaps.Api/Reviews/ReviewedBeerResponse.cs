using Decaps.Api.Photos;
using Decaps.Domain.Beers;

namespace Decaps.Api.Reviews;

public sealed record ReviewedBeerResponse(
    Guid Id,
    string Name,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    bool AlcoholFree,
    CatalogPhotoResponse? CatalogPhoto)
{
    public static ReviewedBeerResponse From(Beer beer) =>
        new(
            beer.Id.Value,
            beer.Name,
            beer.Color,
            beer.AlcoholByVolume,
            beer.IsAlcoholFree,
            CatalogPhotoResponse.Of(beer));
}
