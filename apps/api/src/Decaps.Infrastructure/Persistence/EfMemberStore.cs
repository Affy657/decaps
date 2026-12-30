using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfMemberStore(DecapsDbContext context, TimeProvider time) : IMemberStore
{
    public Task<MemberId?> FindByEmailAsync(EmailHash email, CancellationToken cancellationToken) =>
        context.Members
            .Where(member => member.EmailHash == email)
            .Select(member => (MemberId?)member.Id)
            .SingleOrDefaultAsync(cancellationToken);

    public async Task<bool> IsExcludedAsync(
        EmailHash email,
        EmailHash mailbox,
        DateTimeOffset now,
        CancellationToken cancellationToken) =>
        await context.Exclusions
            .Where(exclusion => exclusion.EndsAt > now)
            .AnyAsync(
                exclusion => exclusion.EmailHash == email
                    || exclusion.EmailHash == mailbox
                    || exclusion.MailboxHash == mailbox,
                cancellationToken)
        || await context.Members
            .Where(member => member.SuspendedAt != null)
            .AnyAsync(
                member => member.EmailHash == mailbox || member.MailboxHash == mailbox,
                cancellationToken);

    public Task<Member> ReadAsync(MemberId member, CancellationToken cancellationToken) =>
        context.Members.AsNoTracking().SingleAsync(candidate => candidate.Id == member, cancellationToken);

    public Task RemoveAsync(MemberId member, CancellationToken cancellationToken) =>
        context.RemoveAsync(member, _ => true, time.GetUtcNow(), cancellationToken);

    public async Task<Member?> TryEditAsync(
        MemberId member,
        ProfileChanges changes,
        CancellationToken cancellationToken)
    {
        var edited = await context.Members.SingleAsync(candidate => candidate.Id == member, cancellationToken);
        changes.ApplyTo(edited);
        return await context.TrySaveChangesAsync(cancellationToken) ? edited : null;
    }

    public async Task<JoinOutcome> TryJoinAsync(
        Member member,
        Session session,
        SignUp signUp,
        CancellationToken cancellationToken)
    {
        context.SignUps.Remove(signUp);
        context.Members.Add(member);
        context.Sessions.Add(session);
        try
        {
            await context.SaveChangesAsync(cancellationToken);
            return JoinOutcome.Joined;
        }
        catch (DbUpdateConcurrencyException)
        {
            return JoinOutcome.SignUpUsed;
        }
        catch (DbUpdateException conflict)
            when (conflict.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation } violation)
        {
            return violation.ConstraintName == MemberConfiguration.UsernameIndex
                && await FindByEmailAsync(member.EmailHash, cancellationToken) is null
                ? JoinOutcome.UsernameTaken
                : JoinOutcome.SignUpUsed;
        }
    }
}
