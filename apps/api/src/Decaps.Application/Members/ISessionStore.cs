using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record OpenedSession(Session Session, bool IsSuspended);

public interface ISessionStore
{
    Task<OpenedSession?> FindOpenedAsync(SessionToken token, CancellationToken cancellationToken);

    Task<IReadOnlyList<Session>> ReadOwnAsync(MemberId member, DateTimeOffset now, CancellationToken cancellationToken);

    Task AddAsync(Session session, CancellationToken cancellationToken);

    Task KeepUseAsync(Session session, CancellationToken cancellationToken);

    Task KeepAdminProofAsync(Session session, CancellationToken cancellationToken);

    Task ForgetAdminProofsAsync(MemberId member, CancellationToken cancellationToken);

    Task RemoveAsync(SessionToken token, CancellationToken cancellationToken);

    Task<bool> RemoveAsync(Session session, CancellationToken cancellationToken);

    Task RemoveOthersAsync(MemberId member, SessionToken kept, CancellationToken cancellationToken);
}
