using Decaps.Application.Assistants;
using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record AdminKeyState(bool IsSetUp, int RecoveryCodesLeft);

public sealed record ProposedKey(AuthenticatorSecret Secret, Username Account);

public sealed record KeyConfirmation(SecondCheckAnswer Answer, IReadOnlyList<RecoveryCode> RecoveryCodes);

public sealed class SecondCheck(
    IMemberStore members,
    IAdminKeyStore keys,
    IAdminKeySeal seal,
    ISessionStore sessions,
    IAssistantAccesses assistants,
    TimeProvider time)
{
    public async Task<AdminKeyState> ReadAsync(MemberId member, CancellationToken cancellationToken)
    {
        var (_, email) = await FindAdminAsync(member, cancellationToken);
        var key = await keys.FindAsync(email, cancellationToken);
        return new AdminKeyState(key is { IsSetUp: true }, key?.RecoveryCodeHashes.Count ?? 0);
    }

    public async Task<ProposedKey?> ProposeAsync(MemberId member, AdminProof proof, CancellationToken cancellationToken)
    {
        var (account, email) = await FindAdminAsync(member, cancellationToken);
        var secret = AuthenticatorSecret.Generate();
        var sealedSecret = seal.Seal(secret, email);
        return await keys.ChangeAsync(email, key => key.TryPropose(sealedSecret, proof), cancellationToken)
            ? new ProposedKey(secret, account)
            : null;
    }

    public async Task<KeyConfirmation> ConfirmAsync(
        MemberId member,
        SessionToken token,
        AdminProof proof,
        string? typed,
        CancellationToken cancellationToken)
    {
        if (!LoginDigits.TryCreate(typed, out var digits))
        {
            return new KeyConfirmation(SecondCheckAnswer.WrongCode, []);
        }

        var (_, email) = await FindAdminAsync(member, cancellationToken);
        var codes = Enumerable.Range(0, RecoveryCode.CountPerKey).Select(_ => RecoveryCode.Generate()).ToList();
        var hashes = codes.ConvertAll(code => seal.Hash(code, email));
        var now = time.GetUtcNow();
        var answer = await keys.ChangeAsync(
            email,
            key => (key.SealedProposal ?? key.SealedSecret) is { } pending
                ? key.Confirm(seal.Open(pending, email), digits, hashes, proof, now)
                : SecondCheckAnswer.WrongCode,
            cancellationToken);
        if (answer != SecondCheckAnswer.Right)
        {
            return new KeyConfirmation(answer, []);
        }

        await sessions.ForgetAdminProofsAsync(member, CancellationToken.None);
        await assistants.ForgetAsync(member, CancellationToken.None);
        await KeepProofAsync(token, now);
        return new KeyConfirmation(answer, codes);
    }

    public async Task<SecondCheckAnswer> ProveAsync(
        MemberId member,
        SessionToken token,
        string? typed,
        CancellationToken cancellationToken)
    {
        var (_, email) = await FindAdminAsync(member, cancellationToken);
        var now = time.GetUtcNow();
        var answer = await keys.ChangeAsync(email, key => Check(key, typed, now), cancellationToken);
        if (answer == SecondCheckAnswer.Right)
        {
            await KeepProofAsync(token, now);
        }

        return answer;
    }

    private SecondCheckAnswer Check(AdminKey key, string? typed, DateTimeOffset now)
    {
        if (key.SealedSecret is not { } sealedSecret)
        {
            return SecondCheckAnswer.WrongCode;
        }

        if (LoginDigits.TryCreate(typed, out var digits))
        {
            return key.Prove(seal.Open(sealedSecret, key.EmailHash), digits, now);
        }

        return RecoveryCode.TryCreate(typed, out var code)
            ? key.ProveByRecovery(seal.Hash(code, key.EmailHash), now)
            : SecondCheckAnswer.WrongCode;
    }

    private async Task KeepProofAsync(SessionToken token, DateTimeOffset now)
    {
        if (await sessions.FindOpenedAsync(token, CancellationToken.None) is var (session, _))
        {
            session.ProveAdmin(now);
            await sessions.KeepAdminProofAsync(session, CancellationToken.None);
        }
    }

    private async Task<(Username Account, EmailHash Email)> FindAdminAsync(
        MemberId member,
        CancellationToken cancellationToken)
    {
        var admin = await members.ReadAsync(member, cancellationToken);
        return (admin.Username, admin.EmailHash);
    }
}
