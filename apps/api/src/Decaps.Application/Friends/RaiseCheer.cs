using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class RaiseCheer(
    ICheerStore cheers,
    IMemberStore members,
    NotifyMember notifyMember,
    TimeProvider time)
{
    public async Task<bool> ExecuteAsync(
        MemberId member,
        Username friend,
        BeerId beer,
        CancellationToken cancellationToken)
    {
        if (await cheers.FindNewBeerAsync(member, friend, beer, cancellationToken) is not { } newBeer
            || !Cheer.TryRaise(member, newBeer.Friend, newBeer.Scan, time.GetUtcNow(), out var cheer))
        {
            return false;
        }

        if (await cheers.TryAddAsync(cheer, cancellationToken))
        {
            var cheering = await members.ReadAsync(member, CancellationToken.None);
            await notifyMember.ExecuteAsync(
                newBeer.Friend,
                new Notification.CheerReceived(cheering.Username, beer, newBeer.Name),
                CancellationToken.None);
        }

        return true;
    }
}
