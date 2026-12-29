using Decaps.Api.Photos;
using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record BeerSuggestionResponse(
    Guid Id,
    string Name,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    CatalogPhotoResponse? CatalogPhoto)
{
    public static BeerSuggestionResponse From(Beer beer) =>
        new(beer.Id.Value, beer.Name, beer.Color, beer.AlcoholByVolume, CatalogPhotoResponse.From(beer.Photo));
}
