using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Beers;

public sealed class SearchBeers(IBeerCatalog catalog)
{
    private const int SuggestionLimit = 5;
    private const int MatchLimit = 50;

    public async Task<IReadOnlyList<SuggestedBeer>> ExecuteAsync(
        MemberId reader,
        string? typed,
        bool? alcoholFree,
        Gtin? code,
        bool wholeBrand,
        CancellationToken cancellationToken)
    {
        if (!BeerName.TryCreate(typed, out var words))
        {
            return [];
        }

        var leftOut = await ReadLeftOutAsync(reader, code, cancellationToken);
        var found = await FindAsync(words, alcoholFree, leftOut, wholeBrand, cancellationToken);
        var toFind = await catalog.ReadToFindAsync([.. found.Select(beer => beer.Id)], cancellationToken);
        return [.. found.Select(beer => new SuggestedBeer(beer, toFind.Contains(beer.Id)))];
    }

    private async Task<IReadOnlyList<Beer>> FindAsync(
        BeerName words,
        bool? alcoholFree,
        IReadOnlyCollection<BeerId> leftOut,
        bool wholeBrand,
        CancellationToken cancellationToken)
    {
        var isAlcoholFree = alcoholFree ?? (AlcoholFree.IsSaidBy(words.Value) ? true : null);
        var matches = await catalog.SearchAsync(
            isAlcoholFree is null ? words.Value : AlcoholFree.Unsaid(words.Value),
            leftOut,
            MatchLimit,
            cancellationToken);
        return
        [
            .. matches
                .Where(match => isAlcoholFree is null || match.Beer.IsAlcoholFree == isAlcoholFree)
                .Where(match => wholeBrand || match.IsLookAlike)
                .Where((match, rank) => (wholeBrand && match.IsOfNamedBrand) || rank < SuggestionLimit)
                .Select(match => match.Beer),
        ];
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
