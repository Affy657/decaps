using Decaps.Api.Photos;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;

namespace Decaps.Api.Extras;

public sealed record ExtraResponse(
    Guid Id,
    string Name,
    ExtraFamily Family,
    BeerFormat Format,
    CatalogPhotoResponse? CatalogPhoto)
{
    public static ExtraResponse From(Extra extra) => new(
        extra.Id.Value,
        extra.Name.Value,
        extra.Family,
        extra.Format,
        CatalogPhotoResponse.From(extra.Photo));
}
