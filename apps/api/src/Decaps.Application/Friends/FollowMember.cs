using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class FollowMember(IFriendStore friends, TimeProvider time)
{
    public async Task<FollowResult> ExecuteAsync(MemberId member, Username username, CancellationToken cancellationToken)
    {
        if (await friends.FindAsync(username, cancellationToken) is not { } followed)
        {
            return FollowResult.UnknownMember;
        }

        if (!Follow.TryStart(member, followed, time.GetUtcNow(), out var follow))
        {
            return FollowResult.Yourself;
        }

        await friends.AddAsync(follow, cancellationToken);
        return FollowResult.Followed;
    }
}
