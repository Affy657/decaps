using Decaps.Api.Photos;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;

namespace Decaps.Api.Friends;

public sealed record MemberFormatResponse(BeerFormat Format, decimal? VolumeCentiliters, DateTimeOffset AddedAt);

public sealed record MemberBeerResponse(
    Guid Id,
    string Name,
    BeerStyle? Style,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    DateTimeOffset AddedAt,
    decimal? Rating,
    CatalogPhotoResponse? CatalogPhoto,
    IReadOnlyList<FormatPhotoResponse> CatalogPhotos,
    IReadOnlyList<MemberFormatResponse> Formats)
{
    public static MemberBeerResponse From(OwnedBeer owned) => new(
        owned.Beer.Id.Value,
        owned.Beer.Name,
        owned.Beer.Style,
        owned.Beer.Color,
        owned.Beer.AlcoholByVolume,
        owned.AddedAt,
        owned.Rating?.Stars,
        CatalogPhotoResponse.Of(owned.Beer),
        FormatPhotoResponse.From(owned.Beer),
        [.. owned.Formats.Select(format =>
            new MemberFormatResponse(format.Format, format.VolumeCentiliters, format.AddedAt))]);
}
