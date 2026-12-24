namespace Decaps.Domain.Beers;

public readonly record struct BeerName
{
    public const int MaximumLength = 80;

    private const int MinimumLength = 2;

    private BeerName(string value) => Value = value;

    public string Value { get; }

    public static bool TryCreate(string? candidate, out BeerName name)
    {
        name = default;
        var kept = string.Join(' ', (candidate ?? string.Empty).Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        if (kept.Length is < MinimumLength or > MaximumLength || !kept.Any(char.IsLetterOrDigit) || kept.Any(char.IsControl))
        {
            return false;
        }

        name = new BeerName(kept);
        return true;
    }

    public override string ToString() => Value;
}
