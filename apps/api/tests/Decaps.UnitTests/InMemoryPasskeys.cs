using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryPasskeys : IPasskeyStore, IPasskeySeal, IPasskeyVerifier
{
    private readonly Dictionary<string, PasskeyChallenge> _challenges = [];

    public List<Passkey> Passkeys { get; } = [];

    public bool IsForged { get; set; }

    public bool IsUsedMeanwhile { get; set; }

    public string Seal(string? memberHandle, DateTimeOffset issuedAt)
    {
        var challenge = $"challenge {_challenges.Count}";
        _challenges.Add(challenge, new PasskeyChallenge(challenge, memberHandle, issuedAt));
        return challenge;
    }

    public PasskeyChallenge? Open(string clientData) => _challenges.GetValueOrDefault(clientData);

    public string HandleOf(MemberId member) => $"handle of {member.Value}";

    public Task<PasskeyCredential?> VerifyAsync(
        CreatedPasskey created,
        PasskeyChallenge challenge,
        CancellationToken cancellationToken) =>
        Task.FromResult(IsForged ? null : SamplePasskeys.Credential(created.Credential));

    public Task<uint?> VerifyAsync(
        PasskeyProof proof,
        PasskeyChallenge challenge,
        Passkey passkey,
        CancellationToken cancellationToken) =>
        Task.FromResult<uint?>(IsForged ? null : 1);

    public Task<Passkey?> FindAsync(CredentialId credential, CancellationToken cancellationToken) =>
        Task.FromResult(Passkeys.Find(passkey => passkey.CredentialId == credential));

    public Task<IReadOnlyList<Passkey>> ReadOwnAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<Passkey>>([.. Passkeys.Where(passkey => passkey.MemberId == member)]);

    public Task<PasskeyCreation> AddAsync(Passkey passkey, CancellationToken cancellationToken)
    {
        if (Passkeys.Count(other => other.MemberId == passkey.MemberId) >= Passkey.MostPerMember)
        {
            return Task.FromResult(PasskeyCreation.TooMany);
        }

        if (Passkeys.Exists(other => other.CredentialId == passkey.CredentialId))
        {
            return Task.FromResult(PasskeyCreation.Refused);
        }

        Passkeys.Add(passkey);
        return Task.FromResult(PasskeyCreation.Created);
    }

    public Task<bool> TryKeepUseAsync(Passkey passkey, CancellationToken cancellationToken) =>
        Task.FromResult(!IsUsedMeanwhile);

    public Task<bool> RemoveAsync(MemberId member, PasskeyId id, CancellationToken cancellationToken) =>
        Task.FromResult(Passkeys.RemoveAll(passkey => passkey.MemberId == member && passkey.Id == id) > 0);
}
