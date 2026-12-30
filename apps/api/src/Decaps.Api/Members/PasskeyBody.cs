namespace Decaps.Api.Members;

public sealed record PasskeyBody(string Credential, string ClientData, string Attestation);
