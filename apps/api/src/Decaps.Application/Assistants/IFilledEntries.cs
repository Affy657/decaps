using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Application.Assistants;

public interface IFilledEntries
{
    Task<FilledEntry?> ReadAsync(EntryId entry, CancellationToken cancellationToken);

    Task<EntryId?> FindAsync(FactId fact, CancellationToken cancellationToken);

    Task<WrittenFacts> ReadLatestAsync(Range places, CancellationToken cancellationToken);

    Task<TResult?> ChangeAsync<TResult>(
        EntryId entry,
        Func<FilledEntry, TResult> change,
        CancellationToken cancellationToken);

    Task<bool> AddAsync(Beer beer, IReadOnlyList<CatalogFact> facts, CancellationToken cancellationToken);

    Task<bool> AddAsync(Brewery brewery, CatalogFact name, CancellationToken cancellationToken);
}
