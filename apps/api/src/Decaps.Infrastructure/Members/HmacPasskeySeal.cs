using System.Buffers.Text;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed class HmacPasskeySeal(KeyedHash hash) : IPasskeySeal
{
    private const int NonceBytes = 16;

    private readonly SignedText _signed = new(hash, "passkey-challenge");

    public string Seal(string? memberHandle, DateTimeOffset issuedAt)
    {
        var time = issuedAt.ToUnixTimeMilliseconds().ToString(CultureInfo.InvariantCulture);
        var signed = _signed.Sign(memberHandle, time, RandomNumberGenerator.GetHexString(NonceBytes * 2));
        return Base64Url.EncodeToString(Encoding.UTF8.GetBytes(signed));
    }

    public PasskeyChallenge? Open(string clientData)
    {
        if (PasskeyClientData.ReadChallenge(clientData) is not { } challenge
            || _signed.Read(Encoding.UTF8.GetString(Base64Url.DecodeFromChars(challenge)))
                is not [var memberHandle, var time, _])
        {
            return null;
        }

        return new PasskeyChallenge(
            challenge,
            memberHandle.Length == 0 ? null : memberHandle,
            DateTimeOffset.FromUnixTimeMilliseconds(long.Parse(time, CultureInfo.InvariantCulture)));
    }

    public string HandleOf(MemberId member) =>
        Base64Url.EncodeToString(Convert.FromHexString(hash.Of($"passkey-handle:{member.Value}")));
}
