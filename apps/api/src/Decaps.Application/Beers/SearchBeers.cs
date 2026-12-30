using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Beers;

public sealed class SearchBeers(IBeerCatalog catalog)
{
    private const int SuggestionLimit = 5;
    private const int SortedLimit = 50;

    public async Task<IReadOnlyList<SuggestedBeer>> ExecuteAsync(
        MemberId reader,
        string? typed,
        bool? alcoholFree,
        Gtin? code,
        CancellationToken cancellationToken)
    {
        if (!BeerName.TryCreate(typed, out var words))
        {
            return [];
        }

        var leftOut = await ReadLeftOutAsync(reader, code, cancellationToken);
        var found = await FindAsync(words, alcoholFree, leftOut, cancellationToken);
        var toFind = await catalog.ReadToFindAsync([.. found.Select(beer => beer.Id)], cancellationToken);
        return [.. found.Select(beer => new SuggestedBeer(beer, toFind.Contains(beer.Id)))];
    }

    private async Task<IReadOnlyList<Beer>> FindAsync(
        BeerName words,
        bool? alcoholFree,
        IReadOnlyCollection<BeerId> leftOut,
        CancellationToken cancellationToken)
    {
        if ((alcoholFree ?? (AlcoholFree.IsSaidBy(words.Value) ? true : null)) is not { } isAlcoholFree)
        {
            return await catalog.SearchAsync(words.Value, leftOut, SuggestionLimit, cancellationToken);
        }

        var found = await catalog.SearchAsync(
            AlcoholFree.Unsaid(words.Value),
            leftOut,
            SortedLimit,
            cancellationToken);
        return [.. found.Where(beer => beer.IsAlcoholFree == isAlcoholFree).Take(SuggestionLimit)];
    }

    private async Task<IReadOnlyCollection<BeerId>> ReadLeftOutAsync(
        MemberId reader,
        Gtin? code,
        CancellationToken cancellationToken)
    {
        var hidden = await catalog.ReadHiddenFromAsync(reader, cancellationToken);
        return code is { } scanned
            && await catalog.FindByCodeAsync(scanned, cancellationToken) is { Beer.Id: var expected }
            && await catalog.IsToFindAsync(expected, cancellationToken)
                ? [.. hidden, expected]
                : hidden;
    }
}
