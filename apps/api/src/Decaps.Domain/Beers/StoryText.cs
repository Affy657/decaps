namespace Decaps.Domain.Beers;

public readonly record struct StoryText
{
    public const int MaximumLength = 600;

    private StoryText(string value) => Value = value;

    public string Value { get; }

    public static bool TryCreate(string? candidate, out StoryText text)
    {
        text = default;
        var trimmed = candidate?.Trim();
        if (trimmed is not { Length: > 0 and <= MaximumLength } || trimmed.Any(char.IsControl))
        {
            return false;
        }

        text = new StoryText(trimmed);
        return true;
    }
}
