using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record CreatedPasskey(CredentialId Credential, string ClientData, string Attestation);

public sealed record PasskeyProof(
    CredentialId Credential,
    string ClientData,
    string AuthenticatorData,
    string Signature,
    string MemberHandle);

public interface IPasskeyVerifier
{
    Task<PasskeyCredential?> VerifyAsync(
        CreatedPasskey created,
        PasskeyChallenge challenge,
        CancellationToken cancellationToken);

    Task<uint?> VerifyAsync(
        PasskeyProof proof,
        PasskeyChallenge challenge,
        Passkey passkey,
        CancellationToken cancellationToken);
}
