namespace Decaps.Domain.Members;

public sealed record PasskeyCredential(CredentialId Id, string PublicKey, uint SignCount, Guid ManagerMark);
