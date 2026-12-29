using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Api.Photos;

public sealed record FormatPhotoResponse(BeerFormat Format, string Small, string Large)
{
    public static IReadOnlyList<FormatPhotoResponse> From(Beer? beer) =>
    [
        .. (beer?.Photos ?? [])
            .OrderBy(photo => photo.Format)
            .Select(photo => new FormatPhotoResponse(
                photo.Format,
                CatalogPhotoResponse.AddressOf(photo.Name, PhotoSize.Small),
                CatalogPhotoResponse.AddressOf(photo.Name, PhotoSize.Large))),
    ];
}
