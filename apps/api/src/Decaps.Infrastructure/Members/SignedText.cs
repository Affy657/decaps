using System.Security.Cryptography;
using System.Text;

namespace Decaps.Infrastructure.Members;

internal sealed class SignedText(KeyedHash hash, string purpose)
{
    private const char Separator = '.';

    public string Sign(params string?[] parts)
    {
        var content = string.Join(Separator, parts);
        return $"{content}{Separator}{SignatureOf(content)}";
    }

    public IReadOnlyList<string>? Read(string text)
    {
        var end = text.LastIndexOf(Separator);
        return end >= 0 && IsSigned(text[..end], text[(end + 1)..]) ? text[..end].Split(Separator) : null;
    }

    private bool IsSigned(string content, string signature) =>
        CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(signature),
            Encoding.UTF8.GetBytes(SignatureOf(content)));

    private string SignatureOf(string content) => hash.Of($"{purpose}:{content}");
}
