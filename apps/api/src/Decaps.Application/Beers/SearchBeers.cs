using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Beers;

public sealed class SearchBeers(IBeerCatalog catalog)
{
    private const int SuggestionLimit = 5;
    private const int SortedLimit = 50;

    public async Task<IReadOnlyList<Beer>> ExecuteAsync(
        MemberId reader,
        string? typed,
        bool? alcoholFree,
        CancellationToken cancellationToken)
    {
        if (!BeerName.TryCreate(typed, out var words))
        {
            return [];
        }

        var hidden = await catalog.ReadHiddenFromAsync(reader, cancellationToken);
        if ((alcoholFree ?? (AlcoholFree.IsSaidBy(words.Value) ? true : null)) is not { } isAlcoholFree)
        {
            return await catalog.SearchAsync(words.Value, hidden, SuggestionLimit, cancellationToken);
        }

        var found = await catalog.SearchAsync(
            AlcoholFree.Unsaid(words.Value),
            hidden,
            SortedLimit,
            cancellationToken);
        return [.. found.Where(beer => beer.IsAlcoholFree == isAlcoholFree).Take(SuggestionLimit)];
    }
}
