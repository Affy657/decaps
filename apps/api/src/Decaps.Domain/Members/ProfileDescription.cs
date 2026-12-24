using System.Globalization;

namespace Decaps.Domain.Members;

public readonly record struct ProfileDescription
{
    public const int MaximumLength = 80;

    private const char EmojiJoiner = '\u200D';

    private ProfileDescription(string value) => Value = value;

    public string Value => field ?? string.Empty;

    public static bool TryCreate(string? candidate, out ProfileDescription description)
    {
        var kept = string.Join(' ', (candidate ?? string.Empty).Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        var isValid = kept.Length <= MaximumLength && !kept.Any(IsInvisible);
        description = isValid ? new ProfileDescription(kept) : default;
        return isValid;
    }

    public override string ToString() => Value;

    private static bool IsInvisible(char character) =>
        character != EmojiJoiner
        && char.GetUnicodeCategory(character) is UnicodeCategory.Control
            or UnicodeCategory.Format
            or UnicodeCategory.PrivateUse;
}
