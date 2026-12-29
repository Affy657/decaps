using Decaps.Domain.Breweries;

namespace Decaps.Api.Breweries;

public sealed record BreweryBody(
    string Name,
    Country Country,
    string? City = null,
    int? FoundedIn = null,
    StoryTexts? Story = null,
    CoordinatesBody? Coordinates = null)
{
    public Brewery? ToBrewery(BreweryId id)
    {
        var story = Story?.ToStory();
        var coordinates = Coordinates?.ToCoordinates();
        return (Story is not null && story is null) || (Coordinates is not null && coordinates is null)
            ? null
            : Brewery.Describe(id, Name, Country, City, FoundedIn, story, coordinates);
    }
}
