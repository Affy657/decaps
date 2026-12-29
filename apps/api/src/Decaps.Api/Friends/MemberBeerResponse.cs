using Decaps.Api.Photos;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.Friends;

public sealed record MemberFormatResponse(BeerFormat Format, decimal? VolumeCentiliters, DateTimeOffset AddedAt);

public sealed record MemberBeerResponse(
    Guid Id,
    string? Name,
    BeerStyle? Style,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    DateTimeOffset AddedAt,
    decimal? Rating,
    CatalogPhotoResponse? CatalogPhoto,
    IReadOnlyList<FormatPhotoResponse> CatalogPhotos,
    IReadOnlyList<MemberFormatResponse> Formats)
{
    public static MemberBeerResponse From(MemberBeer owned) => new(
        owned.Beer.Id.Value,
        owned.Beer.Described?.Name,
        owned.Beer.Described?.Style,
        owned.Beer.Color,
        owned.Beer.Described?.AlcoholByVolume,
        owned.AddedAt,
        owned.Rating?.Stars,
        CatalogPhotoResponse.Of(owned.Beer.Described),
        FormatPhotoResponse.From(owned.Beer.Described),
        [.. owned.Formats.Select(format =>
            new MemberFormatResponse(format.Format, format.VolumeCentiliters, format.AddedAt))]);
}
