namespace Decaps.Domain.Beers;

public readonly record struct BeerText
{
    public const int MaximumLength = 160;

    private BeerText(string value) => Value = value;

    public string Value { get; }

    public static BeerText Of(BeerName name) => new(name.Value);

    public static bool TryCreate(string? candidate, out BeerText text)
    {
        text = default;
        var trimmed = candidate?.Trim();
        if (trimmed is not { Length: > 0 and <= MaximumLength } || trimmed.Any(char.IsControl))
        {
            return false;
        }

        text = new BeerText(trimmed);
        return true;
    }
}
