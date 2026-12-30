namespace Decaps.Application.Members;

public sealed class OpenPasskeySession(
    IPasskeyStore passkeys,
    IPasskeySeal seal,
    IPasskeyVerifier verifier,
    WelcomeMember welcomeMember,
    TimeProvider time)
{
    public async Task<OpenSessionResult> ExecuteAsync(
        PasskeyProof proof,
        ArrivingBrowser browser,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        if (seal.Open(proof.ClientData) is not { } challenge || !challenge.IsFor(memberHandle: null, now))
        {
            return new OpenSessionResult.PasskeyRefused();
        }

        if (await passkeys.FindAsync(proof.Credential, cancellationToken) is not { } passkey)
        {
            return new OpenSessionResult.UnknownPasskey();
        }

        return await verifier.VerifyAsync(proof, challenge, passkey, cancellationToken) is { } signCount
            && passkey.TryUse(challenge.IssuedAt, signCount, now)
            && await passkeys.TryKeepUseAsync(passkey, cancellationToken)
                ? await welcomeMember.ExecuteAsync(passkey.MemberId, address: null, browser, cancellationToken)
                : new OpenSessionResult.PasskeyRefused();
    }
}
