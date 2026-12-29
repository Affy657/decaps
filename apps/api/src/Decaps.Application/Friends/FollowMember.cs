using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class FollowMember(
    IFriendStore friends,
    IMemberStore members,
    NotifyMember notifyMember,
    TimeProvider time)
{
    public async Task<FollowResult> ExecuteAsync(MemberId member, Username username, CancellationToken cancellationToken)
    {
        if (await friends.FindAsync(member, username, cancellationToken) is not { } followed)
        {
            return FollowResult.UnknownMember;
        }

        if (!Follow.TryStart(member, followed, time.GetUtcNow(), out var follow))
        {
            return FollowResult.Yourself;
        }

        if (await friends.TryAddAsync(follow, cancellationToken))
        {
            var follower = await members.ReadAsync(member, CancellationToken.None);
            await notifyMember.ExecuteAsync(followed, new Notification.NewFollower(follower.Username), CancellationToken.None);
        }

        return FollowResult.Followed;
    }
}
