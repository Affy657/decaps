using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;

namespace Decaps.Application.Assistants;

public sealed record AddedBeer(AddEntryAnswer Answer, BeerId? Beer);

public sealed class AddBeer(IFilledEntries entries, TimeProvider time)
{
    public async Task<AddedBeer> ExecuteAsync(
        string name,
        string brand,
        string variant,
        BeerColor color,
        string source,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var id = new BeerId(Guid.CreateVersion7(now));
        if (!FactSource.TryCreate(source, out var kept))
        {
            return new AddedBeer(AddEntryAnswer.InvalidSource, Beer: null);
        }

        if (Beer.Describe(id, name, brand, variant, style: null, color, alcoholByVolume: null) is not { } beer)
        {
            return new AddedBeer(AddEntryAnswer.InvalidName, Beer: null);
        }

        return await entries.AddAsync(beer, DescribeSources(beer, kept, now), cancellationToken)
            ? new AddedBeer(AddEntryAnswer.Added, id)
            : new AddedBeer(AddEntryAnswer.NameTaken, Beer: null);
    }

    private static List<CatalogFact> DescribeSources(Beer beer, FactSource source, DateTimeOffset now)
    {
        var content = new BeerContent(beer, new BeerInfo { BeerId = beer.Id }, IsUsed: false);
        var entry = new EntryId.OfBeer(beer.Id);
        var facts = new List<CatalogFact>();
        foreach (var field in Enum.GetValues<CatalogField>())
        {
            if (content.Read(field) is { } value)
            {
                facts.Add(CatalogFact.Of(entry, field, value, source.Address, now));
            }
        }

        return facts;
    }
}
