namespace Decaps.Api.Members;

public sealed record PasskeySessionBody(
    string Credential,
    string ClientData,
    string AuthenticatorData,
    string Signature,
    string MemberHandle);
