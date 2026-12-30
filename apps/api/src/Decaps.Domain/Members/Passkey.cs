namespace Decaps.Domain.Members;

public sealed class Passkey
{
    public const int MostPerMember = 10;

    public const int LongestPublicKey = 1024;

    private Passkey()
    {
    }

    public PasskeyId Id { get; private init; }

    public MemberId MemberId { get; private init; }

    public CredentialId CredentialId { get; private init; }

    public string PublicKey { get; private init; } = string.Empty;

    public uint SignCount { get; private set; }

    public PasskeyManager? Manager { get; private init; }

    public DeviceSystem? System { get; private init; }

    public Browser? Browser { get; private init; }

    public DateTimeOffset CreatedAt { get; private init; }

    public DateOnly? LastUsedOn { get; private set; }

    public DateTimeOffset? LastChallengeAt { get; private set; }

    public static Passkey Create(
        MemberId member,
        PasskeyCredential credential,
        SignInDevice device,
        DateTimeOffset now) => new()
        {
            Id = new PasskeyId(Guid.CreateVersion7(now)),
            MemberId = member,
            CredentialId = credential.Id,
            PublicKey = credential.PublicKey,
            SignCount = credential.SignCount,
            Manager = PasskeyManagers.Named(credential.ManagerMark),
            System = device.System,
            Browser = device.Browser,
            CreatedAt = now,
        };

    public bool TryUse(DateTimeOffset challengedAt, uint signCount, DateTimeOffset now)
    {
        if (LastChallengeAt >= challengedAt)
        {
            return false;
        }

        LastChallengeAt = challengedAt;
        SignCount = signCount;
        LastUsedOn = DateOnly.FromDateTime(now.UtcDateTime);
        return true;
    }
}
