using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed class SearchBeers(IBeerCatalog catalog)
{
    private const int SuggestionLimit = 5;

    public async Task<IReadOnlyList<Beer>> ExecuteAsync(string? typed, CancellationToken cancellationToken) =>
        BeerName.TryCreate(typed, out var words)
            ? await catalog.SearchAsync(words.Value, SuggestionLimit, cancellationToken)
            : [];
}
