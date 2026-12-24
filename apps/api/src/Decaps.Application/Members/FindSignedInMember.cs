using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class FindSignedInMember(ISessionStore sessions, TimeProvider time)
{
    public async Task<MemberId?> ExecuteAsync(SessionToken token, CancellationToken cancellationToken)
    {
        var session = await sessions.FindAsync(token, cancellationToken);
        return session is not null && time.GetUtcNow() < session.ExpiresAt ? session.MemberId : null;
    }
}
