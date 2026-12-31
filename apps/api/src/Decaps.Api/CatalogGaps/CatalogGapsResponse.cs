using Decaps.Api.Photos;
using Decaps.Application.CatalogGaps;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Api.CatalogGaps;

public sealed record BeerToCompleteResponse(
    Guid Id,
    string Name,
    BeerColor? Color,
    CatalogPhotoResponse? CatalogPhoto,
    int MemberCount,
    DateTimeOffset? AddedAt,
    bool ToCheck,
    bool IsBlank,
    IReadOnlyList<BeerGap> Gaps)
{
    public static BeerToCompleteResponse From(BeerToComplete found) => new(
        found.Beer.Id.Value,
        found.Beer.Name,
        found.Beer.Color,
        CatalogPhotoResponse.Of(found.Beer),
        found.MemberCount,
        found.AddedAt,
        found.IsToCheck,
        found.IsBlank,
        found.FindGaps());
}

public sealed record BreweryToCompleteResponse(
    Guid Id,
    string Name,
    Country Country,
    string? City,
    int BeerCount,
    bool IsBlank,
    IReadOnlyList<BreweryGap> Gaps)
{
    public static BreweryToCompleteResponse From(BreweryToComplete found) => new(
        found.Brewery.Id.Value,
        found.Brewery.Name,
        found.Brewery.Country,
        found.Brewery.City,
        found.BeerCount,
        found.IsBlank,
        found.FindGaps());
}

public sealed record CatalogGapsResponse(
    int BeerCount,
    IReadOnlyList<BeerToCompleteResponse> Beers,
    int ToFindCount,
    IReadOnlyList<BeerToCompleteResponse> ToFind,
    int BreweryCount,
    IReadOnlyList<BreweryToCompleteResponse> Breweries)
{
    public static CatalogGapsResponse From(FoundGaps found) => new(
        found.BeerCount,
        [.. found.Beers.Select(BeerToCompleteResponse.From)],
        found.ToFindCount,
        [.. found.ToFind.Select(BeerToCompleteResponse.From)],
        found.BreweryCount,
        [.. found.Breweries.Select(BreweryToCompleteResponse.From)]);
}
