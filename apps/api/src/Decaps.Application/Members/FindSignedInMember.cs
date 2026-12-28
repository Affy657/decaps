using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record SignedInMember(MemberId Id, bool IsSuspended);

public sealed class FindSignedInMember(ISessionStore sessions, TimeProvider time)
{
    public async Task<SignedInMember?> ExecuteAsync(SessionToken token, CancellationToken cancellationToken) =>
        await sessions.FindOpenedAsync(token, cancellationToken) is var (session, isSuspended)
        && time.GetUtcNow() < session.ExpiresAt
            ? new SignedInMember(session.MemberId, isSuspended)
            : null;
}
