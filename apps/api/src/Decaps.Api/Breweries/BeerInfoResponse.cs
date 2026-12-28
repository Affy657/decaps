using Decaps.Application.Breweries;

namespace Decaps.Api.Breweries;

public sealed record BeerInfoResponse(BreweryResponse? Brewery, StoryTexts? Story)
{
    public static BeerInfoResponse? From(DescribedInfo? info) =>
        info is null ? null : new BeerInfoResponse(BreweryResponse.From(info.Brewery), StoryTexts.From(info.Story));
}
