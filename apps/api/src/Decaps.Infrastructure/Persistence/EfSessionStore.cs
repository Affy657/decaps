using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSessionStore(DecapsDbContext context) : ISessionStore
{
    public Task<OpenedSession?> FindOpenedAsync(SessionToken token, CancellationToken cancellationToken) =>
        Matching(token)
            .Join(
                context.Members,
                session => session.MemberId,
                member => member.Id,
                (session, member) => new OpenedSession(session, member.SuspendedAt != null))
            .AsNoTracking()
            .SingleOrDefaultAsync(cancellationToken);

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
