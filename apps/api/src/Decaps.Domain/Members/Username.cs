namespace Decaps.Domain.Members;

public readonly record struct Username
{
    public const int MaximumLength = 20;

    private const int MinimumLength = 2;
    private const string Punctuation = "-_.";
    private const char LastLatinLetter = '\u024F';

    private Username(string value) => Value = value;

    public string Value { get; }

    public static bool TryCreate(string? candidate, out Username username)
    {
        username = default;
        if (candidate is not { Length: >= MinimumLength and <= MaximumLength }
            || !IsLatinLetterOrDigit(candidate[0])
            || !candidate.All(IsAllowed))
        {
            return false;
        }

        username = new Username(candidate);
        return true;
    }

    public override string ToString() => Value;

    private static bool IsAllowed(char character) =>
        IsLatinLetterOrDigit(character) || Punctuation.Contains(character, StringComparison.Ordinal);

    private static bool IsLatinLetterOrDigit(char character) =>
        char.IsAsciiDigit(character) || (character <= LastLatinLetter && char.IsLetter(character));
}
