using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Friends;

public sealed class AnnounceTasting(
    ISentBeerStore sentBeers,
    IMemberStore members,
    DeliverNotification deliverNotification,
    TimeProvider time)
{
    public async Task<IReadOnlyList<SentBy>> ExecuteAsync(MemberId member, Beer beer)
    {
        var senders = await sentBeers.TasteAsync(member, beer.Id, time.GetUtcNow(), CancellationToken.None);
        if (senders.Count > 0)
        {
            var friend = await members.ReadAsync(member, CancellationToken.None);
            await deliverNotification.ExecuteAsync(
                senders,
                new Notification.BeerTasted(NotificationSender.Of(friend), beer.Id, beer.Name),
                CancellationToken.None);
        }

        return await sentBeers.ReadSendersAsync(member, beer.Id, CancellationToken.None);
    }
}
