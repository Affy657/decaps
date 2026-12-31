using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface IFollowStore
{
    Task<MemberId?> FindAsync(MemberId reader, Username username, CancellationToken cancellationToken);

    Task<bool> TryAddAsync(Follow follow, CancellationToken cancellationToken);

    Task RemoveAsync(MemberId follower, MemberId followed, CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberSummary>> SearchAsync(
        MemberId reader,
        Username beginning,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberSummary>> ReadFollowingAsync(MemberId member, CancellationToken cancellationToken);

    Task<IReadOnlyList<MemberSummary>> ReadFollowersAsync(MemberId member, CancellationToken cancellationToken);
}
