using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;

namespace Decaps.Application.Assistants;

public sealed record AddedBeer(AddEntryAnswer Answer, BeerId? Beer);

public sealed class AddBeer(IFilledEntries entries, TimeProvider time)
{
    public async Task<AddedBeer> ExecuteAsync(
        string name,
        IReadOnlyList<ProposedFact> proposed,
        string source,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var id = new BeerId(Guid.CreateVersion7(now));
        if (!FactSource.TryCreate(source, out var kept))
        {
            return new AddedBeer(AddEntryAnswer.InvalidSource, Beer: null);
        }

        if (!BeerText.TryCreate(name, out var valid))
        {
            return new AddedBeer(AddEntryAnswer.InvalidName, Beer: null);
        }

        var entry = new EntryId.OfBeer(id);
        var beer = new Beer { Id = id, Name = valid.Value, IsWrittenAhead = true };
        var filled = new FilledEntry(
            entry,
            new BeerContent(beer, new BeerInfo { BeerId = id }, IsUsed: false),
            [CatalogFact.Of(entry, CatalogField.Name, valid.Value, kept.Address, now)]);
        if (proposed.Any(fact => filled.Fill(fact.Field, fact.Value, fact.Source, now) != FactAnswer.Filled))
        {
            return new AddedBeer(AddEntryAnswer.InvalidValue, Beer: null);
        }

        return filled.Content is BeerContent content
            && await entries.AddAsync(content.Beer, filled.Facts, cancellationToken)
            ? new AddedBeer(AddEntryAnswer.Added, id)
            : new AddedBeer(AddEntryAnswer.NameTaken, Beer: null);
    }
}
