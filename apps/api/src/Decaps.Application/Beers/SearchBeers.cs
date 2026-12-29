using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Beers;

public sealed class SearchBeers(IBeerCatalog catalog)
{
    private const int SuggestionLimit = 5;

    public async Task<IReadOnlyList<Beer>> ExecuteAsync(
        MemberId reader,
        string? typed,
        CancellationToken cancellationToken) =>
        BeerName.TryCreate(typed, out var words)
            ? await catalog.SearchAsync(
                words.Value,
                await catalog.ReadHiddenFromAsync(reader, cancellationToken),
                SuggestionLimit,
                cancellationToken)
            : [];
}
