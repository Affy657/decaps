namespace Decaps.Domain.Beers;

public sealed record Taste
{
    public static Taste Unknown { get; } = new();

    public Intensity? Bitter { get; init; }

    public Intensity? Sweet { get; init; }

    public Intensity? Sour { get; init; }

    public Intensity? Fruity { get; init; }

    public Intensity? Roasted { get; init; }
}
