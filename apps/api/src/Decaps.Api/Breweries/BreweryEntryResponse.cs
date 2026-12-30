using Decaps.Domain.Breweries;

namespace Decaps.Api.Breweries;

public sealed record BreweryEntryResponse(
    Guid Id,
    string Name,
    Country Country,
    string? City,
    int? FoundedIn,
    StoryTexts? Story,
    CoordinatesBody? Coordinates,
    string? Logo)
{
    public static BreweryEntryResponse From(Brewery brewery) => new(
        brewery.Id.Value,
        brewery.Name,
        brewery.Country,
        brewery.City,
        brewery.FoundedIn,
        StoryTexts.From(brewery.Story),
        CoordinatesBody.From(brewery.Coordinates),
        LogoAddress.Of(brewery));
}
