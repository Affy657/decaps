using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public sealed class NotifyOnceADay(ISentNotificationStore store, DeliverNotification deliverNotification)
{
    public async Task ExecuteAsync(SentNotification sent, Notification notification, CancellationToken cancellationToken)
    {
        if (await store.TryKeepAsync(sent, cancellationToken))
        {
            await deliverNotification.ExecuteAsync(sent.RecipientId, notification, cancellationToken);
        }
    }
}
