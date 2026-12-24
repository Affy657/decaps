using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSessionStore(DecapsDbContext context) : ISessionStore
{
    public Task<Session?> FindAsync(SessionToken token, CancellationToken cancellationToken)
    {
        var hash = token.Hash();
        return context.Sessions.AsNoTracking().SingleOrDefaultAsync(session => session.TokenHash == hash, cancellationToken);
    }
}
