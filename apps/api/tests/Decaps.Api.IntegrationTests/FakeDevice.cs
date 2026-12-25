using System.Buffers.Binary;
using System.Buffers.Text;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace Decaps.Api.IntegrationTests;

internal sealed class FakeDevice : IDisposable
{
    private const int SaltLength = 16;
    private const int KeyIdOffset = 21;
    private const int PointLength = 65;
    private const int TagLength = 16;

    private readonly ECDiffieHellman _keys = ECDiffieHellman.Create(ECCurve.NamedCurves.nistP256);
    private readonly byte[] _secret = RandomNumberGenerator.GetBytes(16);

    public string Address { get; } = $"https://web.push.apple.com/{Guid.CreateVersion7():N}";

    public object Registration => new
    {
        address = Address,
        publicKey = Base64Url.EncodeToString(PublicPoint),
        secret = Base64Url.EncodeToString(_secret),
    };

    private byte[] PublicPoint => PointOf(_keys.ExportParameters(includePrivateParameters: false).Q);

    public async Task RegisterAsync(HttpClient client)
    {
        using var answer = await client.PutAsJsonAsync(
            new Uri("/me/device", UriKind.Relative),
            Registration,
            TestContext.Current.CancellationToken);
        answer.EnsureSuccessStatusCode();
    }

    public IReadOnlyList<JsonElement> ShownBy(FakePushService service) =>
        [.. service.ReceivedAt(Address).Select(push => Open(push).GetProperty("notification"))];

    public JsonElement Open(ReceivedPush push)
    {
        var body = push.Body.Span;
        var salt = body[..SaltLength].ToArray();
        var recordSize = BinaryPrimitives.ReadUInt32BigEndian(body[SaltLength..]);
        var senderPoint = body.Slice(KeyIdOffset, PointLength).ToArray();
        var record = body[(KeyIdOffset + PointLength)..];
        ArgumentOutOfRangeException.ThrowIfGreaterThan((uint)record.Length, recordSize);

        using var sender = ECDiffieHellman.Create(new ECParameters
        {
            Curve = ECCurve.NamedCurves.nistP256,
            Q = PointFrom(senderPoint),
        });
        var shared = _keys.DeriveRawSecretAgreement(sender.PublicKey);
        byte[] context = [.. "WebPush: info\0"u8, .. PublicPoint, .. senderPoint];
        var material = HKDF.DeriveKey(HashAlgorithmName.SHA256, shared, 32, _secret, context);
        var key = HKDF.DeriveKey(HashAlgorithmName.SHA256, material, 16, salt, "Content-Encoding: aes128gcm\0"u8.ToArray());
        var nonce = HKDF.DeriveKey(HashAlgorithmName.SHA256, material, 12, salt, "Content-Encoding: nonce\0"u8.ToArray());

        var text = new byte[record.Length - TagLength];
        using var cipher = new AesGcm(key, TagLength);
        cipher.Decrypt(nonce, record[..^TagLength], record[^TagLength..], text);
        var written = text.AsSpan().TrimEnd((byte)0);
        return JsonSerializer.Deserialize<JsonElement>(Encoding.UTF8.GetString(written[..^1]));
    }

    public static ECPoint PointFrom(byte[] bytes) => new() { X = bytes[1..33], Y = bytes[33..] };

    public void Dispose() => _keys.Dispose();

    private static byte[] PointOf(ECPoint point) => [4, .. point.X!, .. point.Y!];
}
