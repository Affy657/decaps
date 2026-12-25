using System.Globalization;

namespace Decaps.Domain.Reviews;

public readonly record struct FeedbackText
{
    public const int MaximumLength = 1000;

    private const char LineBreak = '\n';
    private const char Tab = '\t';

    private FeedbackText(string value) => Value = value;

    public string Value => field ?? string.Empty;

    public static bool TryCreate(string? candidate, out FeedbackText text)
    {
        var typed = (candidate ?? string.Empty).ReplaceLineEndings("\n").Where(IsTyped);
        var kept = string.Concat(typed).Trim();
        var isValid = kept.Length <= MaximumLength && kept.Any(IsVisible);
        text = isValid ? new FeedbackText(kept) : default;
        return isValid;
    }

    private static bool IsTyped(char character) =>
        character is LineBreak or Tab || !char.IsControl(character);

    private static bool IsVisible(char character) =>
        !char.IsWhiteSpace(character) && char.GetUnicodeCategory(character) != UnicodeCategory.Format;
}
