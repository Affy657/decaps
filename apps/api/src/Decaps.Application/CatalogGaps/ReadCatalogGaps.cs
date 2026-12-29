namespace Decaps.Application.CatalogGaps;

public sealed class ReadCatalogGaps(ICatalogGaps catalog)
{
    public Task<FoundGaps> ExecuteAsync(CancellationToken cancellationToken) =>
        FindAsync(beer => beer.FindGaps() is not [], _ => true, ListPage.First, cancellationToken);

    public Task<FoundGaps> FindFillableAsync(ListPage page, CancellationToken cancellationToken) =>
        FindAsync(beer => beer.FindFillableGaps() is not [], _ => true, page, cancellationToken);

    public Task<FoundGaps> FindAddedAsync(ListPage page, CancellationToken cancellationToken) =>
        FindAsync(
            beer => beer.AddedAt is not null && beer.FindFillableGaps() is not [],
            brewery => brewery.HasAddedBeer,
            page,
            cancellationToken);

    private async Task<FoundGaps> FindAsync(
        Func<BeerToComplete, bool> isBeerWanted,
        Func<BreweryToComplete, bool> isBreweryWanted,
        ListPage page,
        CancellationToken cancellationToken)
    {
        var beers = (await catalog.ReadBeersAsync(cancellationToken))
            .Where(isBeerWanted)
            .OrderByDescending(beer => beer.IsBlank)
            .ThenByDescending(beer => beer.AddedAt)
            .ThenByDescending(beer => beer.MemberCount)
            .ThenBy(beer => beer.Beer.Name, StringComparer.Ordinal)
            .ToList();
        var breweries = (await catalog.ReadBreweriesAsync(cancellationToken))
            .Where(brewery => isBreweryWanted(brewery) && brewery.FindGaps() is not [])
            .OrderByDescending(brewery => brewery.IsBlank)
            .ThenByDescending(brewery => brewery.BeerCount)
            .ThenBy(brewery => brewery.Brewery.Name, StringComparer.Ordinal)
            .ToList();
        return new FoundGaps(
            beers.Count,
            [.. beers.Skip(page.Start).Take(ListPage.Size)],
            breweries.Count,
            [.. breweries.Skip(page.Start).Take(ListPage.Size)]);
    }
}
