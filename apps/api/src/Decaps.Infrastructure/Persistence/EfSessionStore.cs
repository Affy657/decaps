using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSessionStore(DecapsDbContext context) : ISessionStore
{
    public Task<OpenedSession?> FindOpenedAsync(SessionToken token, CancellationToken cancellationToken) =>
        Matching(token.Hash())
            .Join(
                context.Members,
                session => session.MemberId,
                member => member.Id,
                (session, member) => new OpenedSession(session, member.SuspendedAt != null))
            .AsNoTracking()
            .SingleOrDefaultAsync(cancellationToken);

    public async Task<IReadOnlyList<Session>> ReadOwnAsync(
        MemberId member,
        DateTimeOffset now,
        CancellationToken cancellationToken) =>
        await LastUsedFirst(member)
            .Where(session => session.ExpiresAt > now)
            .AsNoTracking()
            .ToListAsync(cancellationToken);

    public async Task AddAsync(Session session, CancellationToken cancellationToken)
    {
        context.Sessions.Add(session);
        await context.SaveChangesAsync(cancellationToken);
        var forgotten = LastUsedFirst(session.MemberId)
            .Where(other => other.TokenHash != session.TokenHash)
            .Skip(Session.MostPerMember - 1)
            .Select(other => other.TokenHash);
        await context.Sessions
            .Where(other => forgotten.Contains(other.TokenHash))
            .ExecuteDeleteAsync(cancellationToken);
    }

    public Task KeepUseAsync(Session session, CancellationToken cancellationToken) =>
        Matching(session.TokenHash).ExecuteUpdateAsync(
            change => change
                .SetProperty(kept => kept.System, session.System)
                .SetProperty(kept => kept.Browser, session.Browser)
                .SetProperty(kept => kept.LastUsedOn, session.LastUsedOn),
            cancellationToken);

    public Task KeepAdminProofAsync(Session session, CancellationToken cancellationToken) =>
        Matching(session.TokenHash).ExecuteUpdateAsync(
            change => change.SetProperty(kept => kept.AdminProvenAt, session.AdminProvenAt),
            cancellationToken);

    public Task ForgetAdminProofsAsync(MemberId member, CancellationToken cancellationToken) =>
        context.Sessions
            .Where(session => session.MemberId == member && session.AdminProvenAt != null)
            .ExecuteUpdateAsync(
                change => change.SetProperty(session => session.AdminProvenAt, (DateTimeOffset?)null),
                cancellationToken);

    public Task RemoveAsync(SessionToken token, CancellationToken cancellationToken) =>
        Matching(token.Hash()).ExecuteDeleteAsync(cancellationToken);

    public async Task<bool> RemoveAsync(Session session, CancellationToken cancellationToken) =>
        await Matching(session.TokenHash).ExecuteDeleteAsync(cancellationToken) > 0;

    public Task RemoveOthersAsync(MemberId member, SessionToken kept, CancellationToken cancellationToken)
    {
        var keptHash = kept.Hash();
        return context.Sessions
            .Where(session => session.MemberId == member && session.TokenHash != keptHash)
            .ExecuteDeleteAsync(cancellationToken);
    }

    private IQueryable<Session> Matching(string tokenHash) =>
        context.Sessions.Where(session => session.TokenHash == tokenHash);

    private IQueryable<Session> LastUsedFirst(MemberId member) =>
        context.Sessions
            .Where(session => session.MemberId == member)
            .OrderByDescending(session => session.LastUsedOn ?? DateOnly.MinValue)
            .ThenByDescending(session => session.ExpiresAt);
}
