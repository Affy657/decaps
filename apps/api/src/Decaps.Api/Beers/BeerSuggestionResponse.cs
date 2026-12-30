using Decaps.Api.Photos;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record BeerSuggestionResponse(
    Guid Id,
    string Name,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    bool AlcoholFree,
    CatalogPhotoResponse? CatalogPhoto,
    bool IsToFind)
{
    public static BeerSuggestionResponse From(SuggestedBeer suggested) =>
        new(
            suggested.Beer.Id.Value,
            suggested.Beer.Name,
            suggested.Facts.Color,
            suggested.Facts.AlcoholByVolume,
            suggested.Beer.IsAlcoholFree,
            CatalogPhotoResponse.Of(suggested.Beer),
            suggested.IsToFind);
}
