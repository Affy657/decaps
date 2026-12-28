using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class CloseOwnSession(ISessionStore sessions, TimeProvider time)
{
    public async Task<bool> ExecuteAsync(MemberId member, SessionId id, CancellationToken cancellationToken)
    {
        var own = await sessions.ReadOwnAsync(member, time.GetUtcNow(), cancellationToken);
        return own.SingleOrDefault(session => session.Id == id) is { } chosen
            && await sessions.RemoveAsync(chosen, cancellationToken);
    }
}
