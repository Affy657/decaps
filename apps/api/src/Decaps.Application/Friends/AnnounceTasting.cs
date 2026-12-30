using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class AnnounceTasting(
    ISentBeerStore sentBeers,
    IMemberStore members,
    NotifyMember notifyMember,
    TimeProvider time)
{
    public async Task<IReadOnlyList<SentBy>> ExecuteAsync(MemberId member, Beer beer)
    {
        var senders = await sentBeers.TasteAsync(member, beer.Id, time.GetUtcNow(), CancellationToken.None);
        if (senders.Count > 0)
        {
            var friend = await members.ReadAsync(member, CancellationToken.None);
            await notifyMember.ExecuteAsync(
                senders,
                new Notification.BeerTasted(friend.Username, beer.Id, beer.Name),
                CancellationToken.None);
        }

        return await sentBeers.ReadSendersAsync(member, beer.Id, CancellationToken.None);
    }
}
