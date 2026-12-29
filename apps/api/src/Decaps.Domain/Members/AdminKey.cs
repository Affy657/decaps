namespace Decaps.Domain.Members;

public sealed class AdminKey
{
    private const int WrongCodesBeforePause = 5;

    private static readonly TimeSpan Pause = TimeSpan.FromMinutes(15);

    private AdminKey()
    {
    }

    public EmailHash EmailHash { get; private init; }

    public string? SealedSecret { get; private set; }

    public string? SealedProposal { get; private set; }

    public IReadOnlyList<string> RecoveryCodeHashes { get; private set; } = [];

    public long LastStep { get; private set; }

    public int WrongCodes { get; private set; }

    public DateTimeOffset? PausedUntil { get; private set; }

    public bool IsSetUp => SealedSecret is not null;

    public static AdminKey For(EmailHash email) => new() { EmailHash = email };

    public bool TryPropose(string sealedSecret, AdminProof proof)
    {
        SealedProposal = CanReplace(proof) ? sealedSecret : SealedProposal;
        return CanReplace(proof);
    }

    public SecondCheckAnswer Confirm(
        AuthenticatorSecret pending,
        LoginDigits digits,
        IReadOnlyList<string> recoveryCodeHashes,
        AdminProof proof,
        DateTimeOffset now)
    {
        if (!CanReplace(proof))
        {
            return SecondCheckAnswer.ProofNeeded;
        }

        var step = pending.FindStep(digits, now, after: 0);
        var answer = Answer(step is not null, now);
        if (answer == SecondCheckAnswer.Right)
        {
            (SealedSecret, SealedProposal) = (SealedProposal ?? SealedSecret, null);
            LastStep = Math.Max(LastStep, step.GetValueOrDefault());
            RecoveryCodeHashes = recoveryCodeHashes;
        }

        return answer;
    }

    public SecondCheckAnswer Prove(AuthenticatorSecret secret, LoginDigits digits, DateTimeOffset now)
    {
        var step = secret.FindStep(digits, now, after: LastStep);
        var answer = Answer(step is not null, now);
        if (answer == SecondCheckAnswer.Right)
        {
            LastStep = step.GetValueOrDefault();
        }

        return answer;
    }

    public SecondCheckAnswer ProveByRecovery(string codeHash, DateTimeOffset now)
    {
        var answer = Answer(RecoveryCodeHashes.Contains(codeHash), now);
        if (answer == SecondCheckAnswer.Right)
        {
            RecoveryCodeHashes = [.. RecoveryCodeHashes.Where(kept => kept != codeHash)];
        }

        return answer;
    }

    private bool CanReplace(AdminProof proof) => !IsSetUp || proof == AdminProof.Recent;

    private SecondCheckAnswer Answer(bool isRight, DateTimeOffset now)
    {
        if (PausedUntil > now)
        {
            return SecondCheckAnswer.TooManyWrongCodes;
        }

        PausedUntil = null;
        WrongCodes = isRight ? 0 : WrongCodes + 1;
        if (WrongCodes < WrongCodesBeforePause)
        {
            return isRight ? SecondCheckAnswer.Right : SecondCheckAnswer.WrongCode;
        }

        WrongCodes = 0;
        PausedUntil = now + Pause;
        return SecondCheckAnswer.TooManyWrongCodes;
    }
}
