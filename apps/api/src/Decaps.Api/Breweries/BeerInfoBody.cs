using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Api.Breweries;

public sealed record BeerInfoBody(Guid? Brewery = null, StoryTexts? Story = null)
{
    public BeerInfo? ToInfo(BeerId beer)
    {
        var story = Story?.ToStory();
        if (Story is not null && story is null)
        {
            return null;
        }

        BreweryId? brewery = Brewery is { } known ? new BreweryId(known) : null;
        return new BeerInfo { BeerId = beer, BreweryId = brewery, Story = story };
    }
}
