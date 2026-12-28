using Decaps.Domain.Breweries;

namespace Decaps.Domain.Beers;

public sealed record BeerInfo
{
    public required BeerId BeerId { get; init; }

    public BreweryId? BreweryId { get; init; }

    public Story? Story { get; init; }

    public bool IsEmpty => BreweryId is null && Story is null;
}
