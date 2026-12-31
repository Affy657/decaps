using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryFollows : IFollowStore
{
    public IReadOnlyList<Member> Members { get; init; } = [];

    public List<Follow> Follows { get; } = [];

    public Task<MemberId?> FindAsync(MemberId reader, Username username, CancellationToken cancellationToken) =>
        Task.FromResult(Members.Where(member => member.Username == username)
            .Select(member => (MemberId?)member.Id)
            .SingleOrDefault());

    public Task<bool> TryAddAsync(Follow follow, CancellationToken cancellationToken)
    {
        var isNew = !Follows.Exists(known => known.FollowerId == follow.FollowerId && known.FollowedId == follow.FollowedId);
        if (isNew)
        {
            Follows.Add(follow);
        }

        return Task.FromResult(isNew);
    }

    public Task RemoveAsync(MemberId follower, MemberId followed, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<IReadOnlyList<MemberSummary>> SearchAsync(
        MemberId reader,
        Username beginning,
        CancellationToken cancellationToken) => throw new NotSupportedException();

    public Task<IReadOnlyList<MemberSummary>> ReadFollowingAsync(MemberId member, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<IReadOnlyList<MemberSummary>> ReadFollowersAsync(MemberId member, CancellationToken cancellationToken) =>
        throw new NotSupportedException();
}
