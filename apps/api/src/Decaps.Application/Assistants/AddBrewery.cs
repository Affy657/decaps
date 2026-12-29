using Decaps.Domain.Assistants;
using Decaps.Domain.Breweries;

namespace Decaps.Application.Assistants;

public sealed record AddedBrewery(AddEntryAnswer Answer, BreweryId? Brewery);

public sealed class AddBrewery(IFilledEntries entries, TimeProvider time)
{
    public async Task<AddedBrewery> ExecuteAsync(
        string name,
        Country country,
        string source,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var id = new BreweryId(Guid.CreateVersion7(now));
        if (!FactSource.TryCreate(source, out var kept))
        {
            return new AddedBrewery(AddEntryAnswer.InvalidSource, Brewery: null);
        }

        if (Brewery.Describe(id, name, country, city: null, foundedIn: null, story: null) is not { } brewery)
        {
            return new AddedBrewery(AddEntryAnswer.InvalidName, Brewery: null);
        }

        var fact = CatalogFact.Of(new EntryId.OfBrewery(id), CatalogField.Name, brewery.Name, kept.Address, now);
        return await entries.AddAsync(brewery, fact, cancellationToken)
            ? new AddedBrewery(AddEntryAnswer.Added, id)
            : new AddedBrewery(AddEntryAnswer.NameTaken, Brewery: null);
    }
}
