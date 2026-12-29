using Decaps.Api.Photos;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.Friends;

public sealed record FavoriteBeerResponse(
    Guid BeerId,
    string? BeerName,
    BeerColor? BeerColor,
    BeerFormat Format,
    CatalogPhotoResponse? CatalogPhoto)
{
    public static FavoriteBeerResponse From(FavoriteBeer favorite) => new(
        favorite.Beer.Id.Value,
        favorite.Beer.Described?.Name,
        favorite.Beer.Color,
        favorite.Format,
        CatalogPhotoResponse.Of(favorite.Beer.Described, favorite.Format));
}
