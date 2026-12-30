using System.Buffers.Text;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed class HmacPasskeySeal(KeyedHash hash) : IPasskeySeal
{
    private const char Separator = '.';
    private const int NonceBytes = 16;

    public string Seal(string? memberHandle, DateTimeOffset issuedAt)
    {
        var time = issuedAt.ToUnixTimeMilliseconds().ToString(CultureInfo.InvariantCulture);
        var content = string.Join(Separator, memberHandle, time, RandomNumberGenerator.GetHexString(NonceBytes * 2));
        return Base64Url.EncodeToString(Encoding.UTF8.GetBytes($"{content}{Separator}{Sign(content)}"));
    }

    public PasskeyChallenge? Open(string clientData)
    {
        if (PasskeyClientData.ReadChallenge(clientData) is not { } challenge)
        {
            return null;
        }

        var sealedContent = Encoding.UTF8.GetString(Base64Url.DecodeFromChars(challenge));
        var end = sealedContent.LastIndexOf(Separator);
        if (end < 0 || !IsSigned(sealedContent[..end], sealedContent[(end + 1)..]))
        {
            return null;
        }

        var parts = sealedContent.Split(Separator);
        return new PasskeyChallenge(
            challenge,
            parts[0].Length == 0 ? null : parts[0],
            DateTimeOffset.FromUnixTimeMilliseconds(long.Parse(parts[1], CultureInfo.InvariantCulture)));
    }

    public string HandleOf(MemberId member) =>
        Base64Url.EncodeToString(Convert.FromHexString(hash.Of($"passkey-handle:{member.Value}")));

    private bool IsSigned(string content, string signature) =>
        CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(signature),
            Encoding.UTF8.GetBytes(Sign(content)));

    private string Sign(string content) => hash.Of($"passkey-challenge:{content}");
}
