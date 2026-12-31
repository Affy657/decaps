namespace Decaps.Application.CatalogGaps;

public sealed record FoundGaps(
    int BeerCount,
    IReadOnlyList<BeerToComplete> Beers,
    int ToFindCount,
    IReadOnlyList<BeerToComplete> ToFind,
    int BreweryCount,
    IReadOnlyList<BreweryToComplete> Breweries);
