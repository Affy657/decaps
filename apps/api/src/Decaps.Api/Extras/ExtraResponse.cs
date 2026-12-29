using Decaps.Api.Photos;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Photos;

namespace Decaps.Api.Extras;

public sealed record ExtraResponse(
    Guid Id,
    string Name,
    ExtraFamily Family,
    BeerFormat Format,
    CatalogPhotoResponse? CatalogPhoto,
    string? OwnPhoto)
{
    public static ExtraResponse From(Extra extra, PhotoName? ownPhoto = null) => new(
        extra.Id.Value,
        extra.Name.Value,
        extra.Family,
        extra.Format,
        CatalogPhotoResponse.From(extra.Photo),
        extra.Photo is null && ownPhoto is { } photo ? ExtraAdditionEndpoints.PhotoOf(extra.Id, photo) : null);
}
