namespace Decaps.Application.CatalogGaps;

public sealed record FoundGaps(
    int BeerCount,
    IReadOnlyList<BeerToComplete> Beers,
    int BreweryCount,
    IReadOnlyList<BreweryToComplete> Breweries);
