using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface ISessionStore
{
    Task<Session?> FindAsync(SessionToken token, CancellationToken cancellationToken);
}
