using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Api.Photos;

public sealed record CatalogPhotoResponse(string Small, string Large)
{
    public static CatalogPhotoResponse? Of(Beer beer) => From(beer.MainPhoto);

    public static CatalogPhotoResponse? Of(Beer beer, BeerFormat format) => From(beer.PhotoOf(format));

    internal static string AddressOf(PhotoName photo, PhotoSize size) =>
        $"{ApiAddress.Base}/photos/{photo.Value}/{EnumNames.Of(size)}";

    private static CatalogPhotoResponse? From(PhotoName? photo) => photo is { } name
        ? new CatalogPhotoResponse(AddressOf(name, PhotoSize.Small), AddressOf(name, PhotoSize.Large))
        : null;
}
