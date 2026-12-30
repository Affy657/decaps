using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public sealed class DeliverNotification(
    IReceivedNotificationStore received,
    NotifyMember notifyMember,
    TimeProvider time)
{
    public Task ExecuteAsync(MemberId recipient, Notification notification, CancellationToken cancellationToken) =>
        ExecuteAsync([recipient], notification, cancellationToken);

    public async Task ExecuteAsync(
        IReadOnlyCollection<MemberId> recipients,
        Notification notification,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        await received.KeepAsync(
            [.. recipients.Select(recipient => ReceivedNotification.Of(notification, recipient, now))],
            cancellationToken);
        await notifyMember.ExecuteAsync(recipients, notification, cancellationToken);
    }
}
