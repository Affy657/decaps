using Decaps.Domain.Members;

namespace Decaps.Application.Additions;

public interface IContributors
{
    Task<MemberAdditions?> FindAdditionsAsync(Username member, int limit, CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberAddition>> ReadAllAsync(MemberId member, CancellationToken cancellationToken);

    Task<IReadOnlyList<Member>> ReadSuspendedAsync(int limit, CancellationToken cancellationToken);

    Task<bool> BlockAsync(Username member, CancellationToken cancellationToken);

    Task<bool> UnblockAsync(Username member, CancellationToken cancellationToken);
}
