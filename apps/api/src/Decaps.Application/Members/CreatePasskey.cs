using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record NewPasskey(
    string Challenge,
    string MemberHandle,
    Username Username,
    IReadOnlyList<CredentialId> KnownCredentials);

public enum PasskeyCreation
{
    Created,
    Refused,
    TooMany,
}

public sealed class CreatePasskey(
    IMemberStore members,
    IPasskeyStore passkeys,
    IPasskeySeal seal,
    IPasskeyVerifier verifier,
    TimeProvider time)
{
    public async Task<NewPasskey?> StartAsync(MemberId member, CancellationToken cancellationToken)
    {
        var own = await passkeys.ReadOwnAsync(member, cancellationToken);
        if (own.Count >= Passkey.MostPerMember)
        {
            return null;
        }

        var account = await members.ReadAsync(member, cancellationToken);
        var handle = seal.HandleOf(member);
        return new NewPasskey(
            seal.Seal(handle, time.GetUtcNow()),
            handle,
            account.Username,
            [.. own.Select(passkey => passkey.CredentialId)]);
    }

    public async Task<PasskeyCreation> FinishAsync(
        MemberId member,
        CreatedPasskey created,
        SignInDevice device,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        if (seal.Open(created.ClientData) is not { } challenge
            || !challenge.IsFor(seal.HandleOf(member), now)
            || await verifier.VerifyAsync(created, challenge, cancellationToken) is not { } credential)
        {
            return PasskeyCreation.Refused;
        }

        return await passkeys.AddAsync(Passkey.Create(member, credential, device, now), cancellationToken);
    }
}
