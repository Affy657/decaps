using Decaps.Domain.Beers;

namespace Decaps.Domain.Series;

public readonly record struct SeriesName
{
    public const int MaximumLength = 40;

    private SeriesName(string value) => Value = value;

    public string Value { get; }

    public static bool TryCreate(string? candidate, out SeriesName name)
    {
        name = default;
        if (!BeerText.TryCreate(candidate, out var text) || text.Value.Length > MaximumLength)
        {
            return false;
        }

        name = new SeriesName(text.Value);
        return true;
    }
}
