using Decaps.Api.Photos;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record CatalogEntryResponse(
    Guid Id,
    string Name,
    BeerColor? Color,
    CatalogPhotoResponse? CatalogPhoto,
    int MemberCount,
    int CodeCount,
    bool ToCheck)
{
    public static CatalogEntryResponse From(CatalogEntry entry) => new(
        entry.Beer.Id.Value,
        entry.Beer.Name,
        entry.Beer.Color,
        CatalogPhotoResponse.From(entry.Beer.Photo),
        entry.MemberCount,
        entry.CodeCount,
        entry.IsToCheck);
}
