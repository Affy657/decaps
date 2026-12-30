using System.Buffers.Binary;
using System.Buffers.Text;
using System.Formats.Cbor;
using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Text.Json;
using Decaps.Api.Members;

namespace Decaps.Api.IntegrationTests;

internal sealed class FakeAuthenticator : IDisposable
{
    private const byte UserPresent = 0x01;
    private const byte UserVerified = 0x04;
    private const byte NewCredential = 0x40;

    private const string TransportsOfTheCertificate = "1.3.6.1.4.1.45724.2.1.1";

    private static readonly Guid GooglePasswordManager = new("ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4");

    private readonly ECDsa _key = ECDsa.Create(ECCurve.NamedCurves.nistP256);
    private readonly byte[] _credential = RandomNumberGenerator.GetBytes(20);
    private string _memberHandle = string.Empty;

    public string Site { get; set; } = "http://localhost:5183";

    public bool ChecksItsOwner { get; set; } = true;

    public int PublicKeyPadding { get; set; }

    public bool ShowsABrokenCertificate { get; set; }

    public string Credential => Base64Url.EncodeToString(_credential);

    public async Task RegisterAsync(HttpClient client)
    {
        using var answer = await PostAsync(client, "/me/passkeys", await CreateAsync(client));
        answer.EnsureSuccessStatusCode();
    }

    public async Task<PasskeyBody> CreateAsync(HttpClient client)
    {
        using var answer = await PostAsync(client, "/me/passkeys/challenges", body: null);
        if (answer.StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden)
        {
            return new PasskeyBody(Credential, string.Empty, string.Empty);
        }

        answer.EnsureSuccessStatusCode();
        var asked = await ReadAsync<NewPasskeyResponse>(answer);
        _memberHandle = asked.MemberHandle;
        return new PasskeyBody(Credential, ClientData("webauthn.create", asked.Challenge), Attestation());
    }

    public async Task<PasskeySessionBody> SignInAsync(HttpClient client)
    {
        using var answer = await PostAsync(client, "/auth/passkeys/challenges", body: null);
        var asked = await ReadAsync<PasskeyChallengeResponse>(answer);
        var clientData = ClientData("webauthn.get", asked.Challenge);
        var data = AuthenticatorData(Flags, []);
        var signature = _key.SignData(
            [.. data, .. SHA256.HashData(Base64Url.DecodeFromChars(clientData))],
            HashAlgorithmName.SHA256,
            DSASignatureFormat.Rfc3279DerSequence);
        return new PasskeySessionBody(
            Credential,
            clientData,
            Base64Url.EncodeToString(data),
            Base64Url.EncodeToString(signature),
            _memberHandle);
    }

    public static Task<HttpResponseMessage> PostAsync(HttpClient client, string path, object? body) =>
        client.PostAsJsonAsync(new Uri(path, UriKind.Relative), body, TestContext.Current.CancellationToken);

    public void Dispose() => _key.Dispose();

    private byte Flags => (byte)(UserPresent | (ChecksItsOwner ? UserVerified : 0));

    private static async Task<T> ReadAsync<T>(HttpResponseMessage answer) =>
        (await answer.Content.ReadFromJsonAsync<T>(ApiJson.Options, TestContext.Current.CancellationToken))!;

    private string ClientData(string type, string challenge) => Base64Url.EncodeToString(
        JsonSerializer.SerializeToUtf8Bytes(new { type, challenge, origin = Site, crossOrigin = false }));

    private string Attestation()
    {
        var length = new byte[2];
        BinaryPrimitives.WriteUInt16BigEndian(length, (ushort)_credential.Length);
        var manager = ShowsABrokenCertificate ? Guid.Empty : GooglePasswordManager;
        byte[] created = [.. manager.ToByteArray(bigEndian: true), .. length, .. _credential, .. PublicKey()];
        var writer = new CborWriter();
        writer.WriteStartMap(3);
        writer.WriteTextString("fmt");
        writer.WriteTextString(ShowsABrokenCertificate ? "fido-u2f" : "none");
        writer.WriteTextString("attStmt");
        WriteStatement(writer);
        writer.WriteTextString("authData");
        writer.WriteByteString(AuthenticatorData((byte)(Flags | NewCredential), created));
        writer.WriteEndMap();
        return Base64Url.EncodeToString(writer.Encode());
    }

    private void WriteStatement(CborWriter writer)
    {
        writer.WriteStartMap(ShowsABrokenCertificate ? 2 : 0);
        if (ShowsABrokenCertificate)
        {
            writer.WriteTextString("sig");
            writer.WriteByteString([1]);
            writer.WriteTextString("x5c");
            writer.WriteStartArray(1);
            writer.WriteByteString(CertificateWithoutTransports());
            writer.WriteEndArray();
        }

        writer.WriteEndMap();
    }

    private byte[] CertificateWithoutTransports()
    {
        var request = new CertificateRequest("CN=broken", _key, HashAlgorithmName.SHA256);
        request.CertificateExtensions.Add(new X509Extension(TransportsOfTheCertificate, [3, 1, 0], critical: false));
        using var certificate = request.CreateSelfSigned(DateTimeOffset.UtcNow.AddDays(-1), DateTimeOffset.UtcNow.AddDays(1));
        return certificate.RawData;
    }

    private byte[] AuthenticatorData(byte flags, byte[] created) =>
        [.. SHA256.HashData(Encoding.UTF8.GetBytes(new Uri(Site).Host)), flags, 0, 0, 0, 0, .. created];

    private byte[] PublicKey()
    {
        var point = _key.ExportParameters(includePrivateParameters: false).Q;
        var writer = new CborWriter();
        writer.WriteStartMap(PublicKeyPadding == 0 ? 5 : 6);
        WriteNumber(writer, 1, 2);
        WriteNumber(writer, 3, -7);
        WriteNumber(writer, -1, 1);
        writer.WriteInt32(-2);
        writer.WriteByteString(point.X!);
        writer.WriteInt32(-3);
        writer.WriteByteString(point.Y!);
        if (PublicKeyPadding > 0)
        {
            writer.WriteInt32(-70);
            writer.WriteByteString(new byte[PublicKeyPadding]);
        }

        writer.WriteEndMap();
        return writer.Encode();
    }

    private static void WriteNumber(CborWriter writer, int key, int value)
    {
        writer.WriteInt32(key);
        writer.WriteInt32(value);
    }
}
