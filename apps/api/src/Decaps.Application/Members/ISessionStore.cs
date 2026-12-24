using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface ISessionStore
{
    Task<Session?> FindAsync(SessionToken token, CancellationToken cancellationToken);

    Task AddAsync(Session session, CancellationToken cancellationToken);

    Task RemoveAsync(SessionToken token, CancellationToken cancellationToken);
}
