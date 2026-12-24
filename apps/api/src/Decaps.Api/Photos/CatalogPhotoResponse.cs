using Decaps.Domain.Photos;

namespace Decaps.Api.Photos;

public sealed record CatalogPhotoResponse(string Small, string Large)
{
    public static CatalogPhotoResponse? From(PhotoName? photo) => photo is { } name
        ? new CatalogPhotoResponse(AddressOf(name, PhotoSize.Small), AddressOf(name, PhotoSize.Large))
        : null;

    private static string AddressOf(PhotoName photo, PhotoSize size) =>
        $"{ApiAddress.Base}/photos/{photo.Value}/{EnumNames.Of(size)}";
}
