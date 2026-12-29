using Decaps.Api.Beers;
using Decaps.Api.Photos;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;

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
    IReadOnlyList<OwnedFormatResponse> Formats,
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
        [.. owned.FindOwnPhotos().Select(format => new OwnPhotoResponse(format, AddressOf(owned.Beer.Id, format)))],
        owned.FindMissingPhotos(),
        [.. owned.Formats.Select(format =>
            new OwnedFormatResponse(
                format.Format,
                format.VolumeCentiliters,
                format.AddedAt,
                format.CorrectableCode?.Value))],
        owned.FavoriteFormat);

    private static string AddressOf(BeerId beer, BeerFormat format) =>
        $"{ApiAddress.Base}/me/collection/{beer.Value}/formats/{EnumNames.Of(format)}/photo";
}
