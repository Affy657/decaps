using Decaps.Domain.Beers;

namespace Decaps.Api.Breweries;

public sealed record CatalogInfoResponse(Guid? Brewery, StoryTexts? Story)
{
    public static CatalogInfoResponse? From(BeerInfo? info) =>
        info is null ? null : new CatalogInfoResponse(info.BreweryId?.Value, StoryTexts.From(info.Story));
}
