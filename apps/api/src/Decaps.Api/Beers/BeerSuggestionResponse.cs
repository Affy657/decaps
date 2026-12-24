using Decaps.Api.Photos;
using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record BeerSuggestionResponse(Guid Id, string Name, BeerColor? Color, CatalogPhotoResponse? CatalogPhoto)
{
    public static BeerSuggestionResponse From(Beer beer) =>
        new(beer.Id.Value, beer.Name, beer.Color, CatalogPhotoResponse.From(beer.Photo));
}
