using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;

namespace Decaps.Domain.Assistants;

public readonly record struct CodeChallenge
{
    public const string Method = "S256";
    public const int Length = 43;

    private CodeChallenge(string value) => Value = value;

    public string Value { get; }

    public static bool TryCreate(string? candidate, out CodeChallenge challenge)
    {
        challenge = default;
        if (candidate is not { Length: Length } || !candidate.All(IsBase64Url))
        {
            return false;
        }

        challenge = new CodeChallenge(candidate);
        return true;
    }

    public bool Accepts(string verifier) =>
        CryptographicOperations.FixedTimeEquals(
            Encoding.ASCII.GetBytes(Value),
            Encoding.ASCII.GetBytes(Base64Url.EncodeToString(SHA256.HashData(Encoding.ASCII.GetBytes(verifier)))));

    private static bool IsBase64Url(char character) => char.IsAsciiLetterOrDigit(character) || character is '-' or '_';
}
