namespace Decaps.Application.CatalogGaps;

public sealed class ReadCatalogGaps(ICatalogGaps catalog)
{
    private const int ListLimit = 100;

    public async Task<FoundGaps> ExecuteAsync(CancellationToken cancellationToken)
    {
        var beers = (await catalog.ReadBeersAsync(cancellationToken))
            .Where(beer => beer.FindGaps() is not [])
            .OrderByDescending(beer => beer.IsBlank)
            .ThenByDescending(beer => beer.MemberCount)
            .ThenBy(beer => beer.Beer.Name, StringComparer.Ordinal)
            .ToList();
        var breweries = (await catalog.ReadBreweriesAsync(cancellationToken))
            .Where(brewery => brewery.FindGaps() is not [])
            .OrderByDescending(brewery => brewery.IsBlank)
            .ThenByDescending(brewery => brewery.BeerCount)
            .ThenBy(brewery => brewery.Brewery.Name, StringComparer.Ordinal)
            .ToList();
        return new FoundGaps(
            beers.Count,
            [.. beers.Take(ListLimit)],
            breweries.Count,
            [.. breweries.Take(ListLimit)]);
    }
}
