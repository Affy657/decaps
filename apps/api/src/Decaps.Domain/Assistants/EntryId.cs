using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Domain.Assistants;

public abstract record EntryId
{
    private EntryId()
    {
    }

    public sealed record OfBeer(BeerId Beer) : EntryId;

    public sealed record OfBrewery(BreweryId Brewery) : EntryId;
}
