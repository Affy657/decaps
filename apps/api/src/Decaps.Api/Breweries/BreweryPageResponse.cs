using Decaps.Application.Breweries;
using Decaps.Domain.Breweries;

namespace Decaps.Api.Breweries;

public sealed record BreweryPageResponse(
    Guid Id,
    string Name,
    Country Country,
    string? City,
    int? FoundedIn,
    StoryTexts? Story,
    IReadOnlyList<Guid> Beers,
    string? Logo)
{
    public static BreweryPageResponse From(BreweryPage page) => new(
        page.Brewery.Id.Value,
        page.Brewery.Name,
        page.Brewery.Country,
        page.Brewery.City,
        page.Brewery.FoundedIn,
        StoryTexts.From(page.Brewery.Story),
        [.. page.Beers.Select(beer => beer.Value)],
        LogoAddress.Of(page.Brewery));
}
