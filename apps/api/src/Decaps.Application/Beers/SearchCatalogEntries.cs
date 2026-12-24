using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed class SearchCatalogEntries(IBeerCatalog catalog, ICatalogEditor editor)
{
    private const int EntryLimit = 50;

    public async Task<IReadOnlyList<CatalogEntry>> ExecuteAsync(string? typed, CancellationToken cancellationToken)
    {
        var words = BeerName.TryCreate(typed, out var name) ? name.Value : string.Empty;
        var beers = await catalog.SearchAsync(words, EntryLimit, cancellationToken);
        return await editor.DescribeAsync(beers, cancellationToken);
    }
}
