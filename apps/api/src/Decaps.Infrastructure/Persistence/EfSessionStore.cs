using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSessionStore(DecapsDbContext context) : ISessionStore
{
    public Task<Session?> FindAsync(SessionToken token, CancellationToken cancellationToken) =>
        Matching(token).AsNoTracking().SingleOrDefaultAsync(cancellationToken);

    public Task AddAsync(Session session, CancellationToken cancellationToken)
    {
        context.Sessions.Add(session);
        return context.SaveChangesAsync(cancellationToken);
    }

    public Task RemoveAsync(SessionToken token, CancellationToken cancellationToken) =>
        Matching(token).ExecuteDeleteAsync(cancellationToken);

    private IQueryable<Session> Matching(SessionToken token)
    {
        var hash = token.Hash();
        return context.Sessions.Where(session => session.TokenHash == hash);
    }
}
