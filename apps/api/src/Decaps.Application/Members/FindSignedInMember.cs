using Decaps.Application.Usage;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;

namespace Decaps.Application.Members;

public sealed record SignedInMember(MemberId Id, bool IsSuspended, AdminProof AdminProof);

public sealed class FindSignedInMember(ISessionStore sessions, IUsage usage, TimeProvider time)
{
    public async Task<SignedInMember?> ExecuteAsync(
        SessionToken token,
        SignInDevice device,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        if (await sessions.FindOpenedAsync(token, cancellationToken) is not var (session, isSuspended)
            || session.ExpiresAt <= now)
        {
            return null;
        }

        if (session.TryUse(device, now))
        {
            await sessions.KeepUseAsync(session, cancellationToken);
            await usage.CountMembersAsync(Week.Of(now), cancellationToken);
        }

        return new SignedInMember(session.MemberId, isSuspended, session.AdminProofAt(now));
    }
}
