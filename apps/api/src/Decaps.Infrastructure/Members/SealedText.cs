using System.Security.Cryptography;

namespace Decaps.Infrastructure.Members;

internal static class SealedText
{
    private static readonly int NonceLength = AesGcm.NonceByteSizes.MaxSize;
    private static readonly int TagLength = AesGcm.TagByteSizes.MaxSize;

    public static string Seal(ReadOnlySpan<byte> content, byte[] key)
    {
        var parts = new byte[NonceLength + TagLength + content.Length];
        var (nonce, tag, hidden) = PartsOf(parts);
        RandomNumberGenerator.Fill(nonce.Span);
        using var cipher = new AesGcm(key, TagLength);
        cipher.Encrypt(nonce.Span, content, hidden.Span, tag.Span);
        return Convert.ToBase64String(parts);
    }

    public static byte[] Open(string text, byte[] key)
    {
        var (nonce, tag, hidden) = PartsOf(Convert.FromBase64String(text));
        var content = new byte[hidden.Length];
        using var cipher = new AesGcm(key, TagLength);
        cipher.Decrypt(nonce.Span, hidden.Span, tag.Span, content);
        return content;
    }

    private static (Memory<byte> Nonce, Memory<byte> Tag, Memory<byte> Hidden) PartsOf(byte[] parts) => (
        parts.AsMemory(0, NonceLength),
        parts.AsMemory(NonceLength, TagLength),
        parts.AsMemory(NonceLength + TagLength));
}
