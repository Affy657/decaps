using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface IBlockStore
{
    Task<BlockResult> BlockAsync(MemberId blocker, Username blocked, CancellationToken cancellationToken);

    Task<bool> UnblockAsync(MemberId blocker, Username blocked, CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberSummary>> ReadBlockedAsync(MemberId member, CancellationToken cancellationToken);
}
