using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Application.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public sealed class TryNotification(
    IDeviceStore devices,
    IMemberStore members,
    ICollectionStore collections,
    IBeerCatalog catalog,
    IMutedNotificationStore muted,
    NotifyMember notifyMember,
    TimeProvider time)
{
    private const int SeveralTried = 8;

    private static readonly TimeSpan TimeToLockThePhone = TimeSpan.FromSeconds(5);

    public async Task<NotificationTrial> ExecuteAsync(MemberId member, NotificationKind kind, bool isSeveral)
    {
        var known = await devices.ReadAsync(member, time.GetUtcNow(), CancellationToken.None);
        if (known.Count == 0)
        {
            return new NotificationTrial(Devices: 0, Reached: 0, IsMuted: false);
        }

        if ((await muted.ReadAsync(member, CancellationToken.None)).Contains(kind))
        {
            return new NotificationTrial(known.Count, Reached: 0, IsMuted: true);
        }

        var friend = NotificationSender.Of(await members.ReadAsync(member, CancellationToken.None));
        var notification = isSeveral
            ? new Notification.SeveralApproved(kind, SeveralTried)
            : Write(kind, friend, await ChooseBeerAsync(member));
        await Task.Delay(TimeToLockThePhone, time, CancellationToken.None);
        var reached = await notifyMember.ExecuteAsync(member, notification, CancellationToken.None);
        return new NotificationTrial(known.Count, reached, IsMuted: false);
    }

    private static Notification Write(NotificationKind kind, NotificationSender friend, Beer beer) => kind switch
    {
        NotificationKind.NewFollower => new Notification.NewFollower(friend),
        NotificationKind.CheerReceived => new Notification.CheerReceived(friend, beer.Id, beer.Name),
        NotificationKind.BeerReceived => new Notification.BeerReceived(friend, beer.Id, beer.Name),
        NotificationKind.BeerTasted => new Notification.BeerTasted(friend, beer.Id, beer.Name),
        NotificationKind.AdditionApproved => new Notification.AdditionApproved(beer.Id, beer.Name),
        NotificationKind.PhotoApproved => new Notification.PhotoApproved(beer.Id, beer.Name, IsInCatalog: true),
        NotificationKind.ChangeApproved => new Notification.ChangeApproved(beer.Id, beer.Name, EarnedFacts: 1),
        _ => throw new ArgumentOutOfRangeException(nameof(kind), kind, "It has no notification."),
    };

    private async Task<Beer> ChooseBeerAsync(MemberId member)
    {
        var owned = await collections.ReadAsync(member, CancellationToken.None);
        return owned.Beers.MaxBy(beer => beer.AddedAt)?.Beer
            ?? (await catalog.ReadAllAsync(CancellationToken.None))[0];
    }
}
