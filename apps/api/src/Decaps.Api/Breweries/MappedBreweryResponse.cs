using Decaps.Application.Breweries;
using Decaps.Domain.Breweries;

namespace Decaps.Api.Breweries;

public sealed record MappedBreweryResponse(
    Guid Id,
    string Name,
    Country Country,
    string? City,
    CoordinatesBody? Coordinates,
    IReadOnlyList<Guid> Beers,
    string? Logo)
{
    public static MappedBreweryResponse From(BreweryPage page) => new(
        page.Brewery.Id.Value,
        page.Brewery.Name,
        page.Brewery.Country,
        page.Brewery.City,
        CoordinatesBody.From(page.Brewery.Coordinates),
        [.. page.Beers.Select(beer => beer.Value)],
        LogoAddress.Of(page.Brewery));
}
