using System.Buffers.Text;

namespace Decaps.Domain.Members;

public readonly record struct CredentialId
{
    public const int MaximumLength = 1364;

    private CredentialId(string value) => Value = value;

    public string Value { get; }

    public static CredentialId Of(ReadOnlySpan<byte> bytes) => new(Base64Url.EncodeToString(bytes));

    public static bool TryCreate(string? text, out CredentialId credential)
    {
        var isValid = text is { Length: > 0 and <= MaximumLength } && Base64Url.IsValid(text);
        credential = isValid ? Of(Base64Url.DecodeFromChars(text)) : default;
        return isValid;
    }
}
