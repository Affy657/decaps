namespace Decaps.Domain.Members;

public readonly record struct ScreenHash
{
    public const int Length = 64;

    private ScreenHash(string value) => Value = value;

    public string Value { get; }

    public static ScreenHash Of(string screenKey) => new(RandomSecret.Hash(screenKey));

    public static ScreenHash Restore(string value) => new(value);

    public static bool TryCreate(string? text, out ScreenHash hash)
    {
        if (text is not { Length: Length } || !text.All(char.IsAsciiHexDigitLower))
        {
            hash = default;
            return false;
        }

        hash = new ScreenHash(text);
        return true;
    }
}
