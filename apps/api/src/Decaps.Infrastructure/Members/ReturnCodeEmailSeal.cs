using System.Security.Cryptography;
using System.Text;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed class ReturnCodeEmailSeal(KeyedHash hash) : IEmailSeal
{
    private static readonly int NonceLength = AesGcm.NonceByteSizes.MaxSize;
    private static readonly int TagLength = AesGcm.TagByteSizes.MaxSize;

    public string Seal(EmailAddress email, ReturnCode code)
    {
        var content = Encoding.UTF8.GetBytes(email.Value);
        var sealedEmail = new byte[NonceLength + TagLength + content.Length];
        var (nonce, tag, hidden) = PartsOf(sealedEmail);
        RandomNumberGenerator.Fill(nonce.Span);
        using var cipher = CipherFor(code);
        cipher.Encrypt(nonce.Span, content, hidden.Span, tag.Span);
        return Convert.ToBase64String(sealedEmail);
    }

    public EmailAddress? Open(string? sealedEmail, ReturnCode code)
    {
        if (sealedEmail is null)
        {
            return null;
        }

        var (nonce, tag, hidden) = PartsOf(Convert.FromBase64String(sealedEmail));
        var content = new byte[hidden.Length];
        using var cipher = CipherFor(code);
        cipher.Decrypt(nonce.Span, hidden.Span, tag.Span, content);
        return EmailAddress.TryCreate(Encoding.UTF8.GetString(content), out var email) ? email : null;
    }

    private static (Memory<byte> Nonce, Memory<byte> Tag, Memory<byte> Hidden) PartsOf(byte[] sealedEmail) => (
        sealedEmail.AsMemory(0, NonceLength),
        sealedEmail.AsMemory(NonceLength, TagLength),
        sealedEmail.AsMemory(NonceLength + TagLength));

    private AesGcm CipherFor(ReturnCode code) =>
        new(Convert.FromHexString(hash.Of($"google-address:{code.Value}")), TagLength);
}
