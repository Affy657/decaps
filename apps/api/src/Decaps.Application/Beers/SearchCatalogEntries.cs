using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed class SearchCatalogEntries(IBeerCatalog catalog, ICatalogEditor editor)
{
    private const int EntryLimit = 50;

    public async Task<IReadOnlyList<CatalogEntry>> ExecuteAsync(string? typed, CancellationToken cancellationToken)
    {
        var beers = string.IsNullOrWhiteSpace(typed)
            ? await catalog.ReadAllAsync(cancellationToken)
            : await SearchAsync(typed, cancellationToken);
        return await editor.DescribeAsync(beers, cancellationToken);
    }

    private async Task<IReadOnlyList<Beer>> SearchAsync(string typed, CancellationToken cancellationToken) =>
        BeerName.TryCreate(typed, out var name)
            ? [.. (await catalog.SearchAsync(name.Value, except: [], EntryLimit, cancellationToken)).Select(match => match.Beer)]
            : [];
}
