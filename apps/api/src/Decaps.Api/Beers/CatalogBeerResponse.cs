using Decaps.Api.Breweries;
using Decaps.Api.Photos;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record CatalogBeerResponse(
    Guid Id,
    string Name,
    string? Brand,
    string? Variant,
    BeerStyle? Style,
    BeerColor? Color,
    decimal? AlcoholByVolume,
    CatalogPhotoResponse? CatalogPhoto,
    IReadOnlyList<FormatPhotoResponse> CatalogPhotos,
    int MemberCount,
    bool ToCheck,
    IReadOnlyList<CatalogCodeResponse> Codes,
    CatalogInfoResponse? Info)
{
    public static CatalogBeerResponse From(CatalogBeer known)
    {
        var beer = known.Entry.Beer;
        return new CatalogBeerResponse(
            beer.Id.Value,
            beer.Name,
            beer.Brand,
            beer.Variant,
            beer.Style,
            beer.Color,
            beer.AlcoholByVolume,
            CatalogPhotoResponse.Of(beer),
            FormatPhotoResponse.From(beer),
            known.Entry.MemberCount,
            known.Entry.IsToCheck,
            [.. known.Codes.Select(CatalogCodeResponse.From)],
            CatalogInfoResponse.From(known.Info));
    }
}
