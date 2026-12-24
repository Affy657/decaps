namespace Decaps.Domain.Beers;

public sealed record Beer
{
    public required BeerId Id { get; init; }

    public required string Name { get; init; }

    public string? Brand { get; init; }

    public string? Variant { get; init; }

    public BeerStyle? Style { get; init; }

    public BeerColor? Color { get; init; }

    public decimal? AlcoholByVolume { get; init; }
}
