using System.Buffers.Text;
using System.Security.Cryptography;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Web;
using Fido2NetLib;
using Fido2NetLib.Objects;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Members;

public sealed partial class Fido2PasskeyVerifier(
    IOptions<WebPageOptions> page,
    IPasskeySeal seal,
    ILogger<Fido2PasskeyVerifier> logger) : IPasskeyVerifier
{
    private const string AppName = "Décaps'";

    private readonly Fido2 _fido2 = new(ConfigurationFor(
        page.Value.PublicUrl ?? throw new InvalidOperationException("The address of the app is missing.")));

    public async Task<PasskeyCredential?> VerifyAsync(
        CreatedPasskey created,
        PasskeyChallenge challenge,
        CancellationToken cancellationToken)
    {
        var registered = await UnlessRefusedAsync(() => _fido2.MakeNewCredentialAsync(
            new MakeNewCredentialParams
            {
                AttestationResponse = ResponseOf(created),
                OriginalOptions = CreationOf(challenge),
                IsCredentialIdUniqueToUserCallback = (_, _) => Task.FromResult(true),
            },
            cancellationToken));
        return registered is null || Base64Url.GetEncodedLength(registered.PublicKey.Length) > Passkey.LongestPublicKey
            ? null
            : new PasskeyCredential(
                CredentialId.Of(registered.Id),
                Base64Url.EncodeToString(registered.PublicKey),
                registered.SignCount,
                registered.AaGuid);
    }

    public async Task<uint?> VerifyAsync(
        PasskeyProof proof,
        PasskeyChallenge challenge,
        Passkey passkey,
        CancellationToken cancellationToken)
    {
        var handle = Base64Url.DecodeFromChars(seal.HandleOf(passkey.MemberId));
        var verified = await UnlessRefusedAsync(() => _fido2.MakeAssertionAsync(
            new MakeAssertionParams
            {
                AssertionResponse = ResponseOf(proof),
                OriginalOptions = SignInOf(challenge),
                StoredPublicKey = Base64Url.DecodeFromChars(passkey.PublicKey),
                StoredSignatureCounter = passkey.SignCount,
                IsUserHandleOwnerOfCredentialIdCallback = (owner, _) =>
                    Task.FromResult(CryptographicOperations.FixedTimeEquals(owner.UserHandle, handle)),
            },
            cancellationToken));
        return verified?.SignCount;
    }

    private async Task<T?> UnlessRefusedAsync<T>(Func<Task<T>> verify)
        where T : class
    {
        try
        {
            return await verify();
        }
        catch (Exception refusal) when (refusal is not OperationCanceledException)
        {
            LogRefusal(logger, refusal is Fido2VerificationException known ? known.Code.ToString() : refusal.GetType().Name);
            return null;
        }
    }

    private static Fido2Configuration ConfigurationFor(Uri app) => new()
    {
        RPID = app.Host,
        RPName = AppName,
        Origins = new HashSet<string>(StringComparer.Ordinal) { app.GetLeftPart(UriPartial.Authority) },
    };

    private CredentialCreateOptions CreationOf(PasskeyChallenge challenge) => new()
    {
        Rp = new PublicKeyCredentialRpEntity(page.Value.PublicUrl!.Host, AppName),
        User = new Fido2User { Id = [], Name = string.Empty, DisplayName = string.Empty },
        Challenge = Base64Url.DecodeFromChars(challenge.Value),
        PubKeyCredParams = [PubKeyCredParam.ES256, PubKeyCredParam.RS256],
        AuthenticatorSelection = new AuthenticatorSelection
        {
            ResidentKey = ResidentKeyRequirement.Required,
            UserVerification = UserVerificationRequirement.Required,
        },
    };

    private AssertionOptions SignInOf(PasskeyChallenge challenge) => new()
    {
        Challenge = Base64Url.DecodeFromChars(challenge.Value),
        RpId = page.Value.PublicUrl!.Host,
        UserVerification = UserVerificationRequirement.Required,
    };

    private static AuthenticatorAttestationRawResponse ResponseOf(CreatedPasskey created) => new()
    {
        Id = created.Credential.Value,
        RawId = Base64Url.DecodeFromChars(created.Credential.Value),
        Type = PublicKeyCredentialType.PublicKey,
        Response = new AuthenticatorAttestationRawResponse.AttestationResponse
        {
            AttestationObject = Base64Url.DecodeFromChars(created.Attestation),
            ClientDataJson = Base64Url.DecodeFromChars(created.ClientData),
            Transports = [],
        },
        ClientExtensionResults = new AuthenticationExtensionsClientOutputs(),
    };

    private static AuthenticatorAssertionRawResponse ResponseOf(PasskeyProof proof) => new()
    {
        Id = proof.Credential.Value,
        RawId = Base64Url.DecodeFromChars(proof.Credential.Value),
        Type = PublicKeyCredentialType.PublicKey,
        Response = new AuthenticatorAssertionRawResponse.AssertionResponse
        {
            AuthenticatorData = Base64Url.DecodeFromChars(proof.AuthenticatorData),
            ClientDataJson = Base64Url.DecodeFromChars(proof.ClientData),
            Signature = Base64Url.DecodeFromChars(proof.Signature),
            UserHandle = Base64Url.DecodeFromChars(proof.MemberHandle),
        },
        ClientExtensionResults = new AuthenticationExtensionsClientOutputs(),
    };

    [LoggerMessage(LogLevel.Information, "A passkey was refused: {Reason}.")]
    private static partial void LogRefusal(ILogger logger, string reason);
}
