using System.Buffers.Text;
using System.Diagnostics.CodeAnalysis;

namespace Decaps.Domain.Members;

public sealed class Device
{
    public const int PublicKeyLength = 87;
    public const int SecretLength = 22;

    private const int PublicKeyBytes = 65;
    private const int SecretBytes = 16;
    private const byte UncompressedPoint = 4;

    private Device()
    {
    }

    public string SessionHash { get; private init; } = string.Empty;

    public PushAddress Address { get; private init; }

    public string PublicKey { get; private init; } = string.Empty;

    public string Secret { get; private init; } = string.Empty;

    public static bool TryRegister(
        SessionToken session,
        string? address,
        string? publicKey,
        string? secret,
        [NotNullWhen(true)] out Device? device)
    {
        device = PushAddress.TryCreate(address, out var reached)
            && Decode(publicKey, PublicKeyBytes) is [UncompressedPoint, ..] point
            && Decode(secret, SecretBytes) is { } shared
                ? new Device
                {
                    SessionHash = session.Hash(),
                    Address = reached,
                    PublicKey = Base64Url.EncodeToString(point),
                    Secret = Base64Url.EncodeToString(shared),
                }
                : null;
        return device is not null;
    }

    private static byte[]? Decode(string? encoded, int length) =>
        Base64Url.IsValid(encoded, out var decodedLength) && decodedLength == length
            ? Base64Url.DecodeFromChars(encoded)
            : null;
}
