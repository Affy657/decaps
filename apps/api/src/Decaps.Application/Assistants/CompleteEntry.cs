using Decaps.Application.Breweries;
using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed class CompleteEntry(IFilledEntries entries, IBreweries breweries, TimeProvider time)
{
    public async Task<IReadOnlyList<AnsweredFact>?> ExecuteAsync(
        EntryId entry,
        IReadOnlyList<ProposedFact> proposed,
        CancellationToken cancellationToken)
    {
        var unknown = await FindUnknownBreweryAsync(proposed, cancellationToken);
        return await entries.ChangeAsync<IReadOnlyList<AnsweredFact>>(
            entry,
            filled =>
            [
                .. proposed.Select(fact => new AnsweredFact(
                    fact.Field,
                    fact == unknown
                        ? FactAnswer.UnknownBrewery
                        : filled.Fill(fact.Field, fact.Value, fact.Source, time.GetUtcNow()))),
            ],
            cancellationToken);
    }

    private async Task<ProposedFact?> FindUnknownBreweryAsync(
        IReadOnlyList<ProposedFact> proposed,
        CancellationToken cancellationToken)
    {
        var named = proposed.FirstOrDefault(fact => fact.Field == CatalogField.Brewery);
        if (named is null || !Guid.TryParse(named.Value, out var brewery))
        {
            return null;
        }

        var known = await breweries.ReadAllByNameAsync(cancellationToken);
        return known.Any(candidate => candidate.Id.Value == brewery) ? null : named;
    }
}
