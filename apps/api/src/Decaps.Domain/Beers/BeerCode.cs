namespace Decaps.Domain.Beers;

public sealed record BeerCode
{
    public required Gtin Gtin { get; init; }

    public required BeerId BeerId { get; init; }

    public decimal? VolumeCentiliters { get; init; }

    public BeerContainer? Container { get; init; }
}
