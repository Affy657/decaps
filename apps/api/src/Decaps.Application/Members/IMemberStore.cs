using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IMemberStore
{
    Task<MemberId?> FindByEmailAsync(EmailHash email, CancellationToken cancellationToken);

    Task<bool> IsExcludedAsync(
        EmailHash email,
        EmailHash mailbox,
        DateTimeOffset now,
        CancellationToken cancellationToken);

    Task<Member> ReadAsync(MemberId member, CancellationToken cancellationToken);

    Task RemoveAsync(MemberId member, CancellationToken cancellationToken);

    Task<Member?> TryEditAsync(MemberId member, ProfileChanges changes, CancellationToken cancellationToken);

    Task<JoinOutcome> TryJoinAsync(Member member, Session session, SignUp signUp, CancellationToken cancellationToken);
}
