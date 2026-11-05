namespace Decaps.Domain.Beers;

public sealed record Beer
{
    public required string Id { get; init; }

    public required string Name { get; init; }

    public required string Brand { get; init; }

    public required string Variant { get; init; }

    public required string Style { get; init; }

    public required BeerColor Color { get; init; }

    public decimal? AlcoholByVolume { get; init; }

    public required BeerContainer DefaultContainer { get; init; }

    public required string LabelColor { get; init; }

    public required string CapColor { get; init; }
}
