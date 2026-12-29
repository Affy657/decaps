using Decaps.Domain.Breweries;

namespace Decaps.Application.CatalogGaps;

public sealed record BreweryToComplete(Brewery Brewery, int BeerCount, bool HasAddedBeer)
{
    public IReadOnlyList<BreweryGap> FindGaps() =>
    [
        .. new (BreweryGap Gap, bool IsMissing)[]
        {
            (BreweryGap.City, Brewery.City is null),
            (BreweryGap.FoundedIn, Brewery.FoundedIn is null),
            (BreweryGap.Story, Brewery.Story is null),
            (BreweryGap.Coordinates, Brewery.Coordinates is null),
        }
        .Where(fact => fact.IsMissing)
        .Select(fact => fact.Gap),
    ];

    public bool IsBlank => Brewery is { City: null, FoundedIn: null, Story: null, Coordinates: null };
}
