using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Domain.Assistants;

public sealed class CatalogFact
{
    public const int ValueLength = (2 * StoryText.MaximumLength) + 1;

    private CatalogFact()
    {
    }

    public FactId Id { get; private init; }

    public BeerId? BeerId { get; private set; }

    public BreweryId? BreweryId { get; private init; }

    public CatalogField Field { get; private init; }

    public string Value { get; private init; } = string.Empty;

    public string Source { get; private init; } = string.Empty;

    public DateTimeOffset FilledAt { get; private init; }

    public DateTimeOffset? UndoneAt { get; private set; }

    public bool IsUndone => UndoneAt is not null;

    public static CatalogFact Of(
        EntryId entry,
        CatalogField field,
        string value,
        string source,
        DateTimeOffset at) => new()
        {
            Id = new FactId(Guid.CreateVersion7(at)),
            BeerId = (entry as EntryId.OfBeer)?.Beer,
            BreweryId = (entry as EntryId.OfBrewery)?.Brewery,
            Field = field,
            Value = value,
            Source = source,
            FilledAt = at,
        };

    public void FollowTo(BeerId kept) => BeerId = kept;

    internal void Undo(DateTimeOffset at) => UndoneAt = at;
}
