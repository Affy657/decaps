using Decaps.Domain.Beers;

namespace Decaps.Domain.Additions;

public sealed record BeerLabel
{
    public const int LongestText = 80;

    private BeerLabel()
    {
    }

    public static BeerLabel Blank { get; } = new();

    public BeerText? Variant { get; private init; }

    public decimal? AlcoholByVolume { get; private init; }

    public BeerText? Origin { get; private init; }

    public static BeerLabel? TryCreate(string? variant, string? alcoholByVolume, string? origin) =>
        TryRead(variant, out var readVariant)
        && TryReadStrength(alcoholByVolume, out var readStrength)
        && TryRead(origin, out var readOrigin)
            ? new BeerLabel { Variant = readVariant, AlcoholByVolume = readStrength, Origin = readOrigin }
            : null;

    private static bool TryRead(string? typed, out BeerText? read)
    {
        read = null;
        if (string.IsNullOrWhiteSpace(typed))
        {
            return true;
        }

        if (!BeerText.TryCreate(typed, out var text) || text.Value.Length > LongestText)
        {
            return false;
        }

        read = text;
        return true;
    }

    private static bool TryReadStrength(string? typed, out decimal? read)
    {
        read = null;
        if (string.IsNullOrWhiteSpace(typed))
        {
            return true;
        }

        if (!AlcoholContent.TryParse(typed, out var percentage))
        {
            return false;
        }

        read = percentage;
        return true;
    }
}
