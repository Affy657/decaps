using Decaps.Api.Additions;
using Decaps.Api.Beers;
using Decaps.Api.Photos;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;

namespace Decaps.Api.Collections;

public sealed record OwnedFormatResponse(
    BeerFormat Format,
    decimal? VolumeCentiliters,
    DateTimeOffset AddedAt,
    string? CorrectableCode);

public sealed record OwnPhotoResponse(BeerFormat Format, string Address);

public sealed record OwnedBeerResponse(
    Guid Id,
    string Name,
    string? Brand,
    string? Variant,
    BeerStyle? Style,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    DateTimeOffset AddedAt,
    decimal? Rating,
    bool Liked,
    TasteResponse Taste,
    CatalogPhotoResponse? CatalogPhoto,
    IReadOnlyList<FormatPhotoResponse> CatalogPhotos,
    IReadOnlyList<OwnPhotoResponse> OwnPhotos,
    IReadOnlyList<BeerFormat> MissingPhotos,
    IReadOnlyList<BeerField> AwaitedFields,
    IReadOnlyList<OwnedFormatResponse> Formats,
    IReadOnlyList<BeerFormat> KnownFormats,
    BeerFormat? FavoriteFormat)
{
    public static OwnedBeerResponse From(OwnedBeer owned) => new(
        owned.Beer.Id.Value,
        owned.Beer.Name,
        owned.Beer.Brand,
        owned.Beer.Variant,
        owned.Beer.Style,
        owned.Beer.Color,
        owned.Beer.AlcoholByVolume,
        owned.AddedAt,
        owned.Rating?.Stars,
        owned.IsLiked,
        TasteResponse.From(owned.Taste),
        CatalogPhotoResponse.Of(owned.Beer),
        FormatPhotoResponse.From(owned.Beer),
        [.. owned.FindOwnPhotos().Select(photo =>
            new OwnPhotoResponse(photo.Format, AdditionEndpoints.AddressOf(owned.Beer.Id, photo)))],
        owned.FindMissingPhotos(),
        owned.AwaitedFields,
        [.. owned.Formats.Select(format =>
            new OwnedFormatResponse(
                format.Format,
                format.VolumeCentiliters,
                format.AddedAt,
                format.CorrectableCode?.Value))],
        owned.KnownFormats,
        owned.FavoriteFormat);
}
