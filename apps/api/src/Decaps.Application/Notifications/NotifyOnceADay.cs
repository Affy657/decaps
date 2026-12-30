using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public sealed class NotifyOnceADay(ISentNotificationStore store, NotifyMember notifyMember)
{
    public async Task ExecuteAsync(SentNotification sent, Notification notification, CancellationToken cancellationToken)
    {
        if (await store.TryKeepAsync(sent, cancellationToken))
        {
            await notifyMember.ExecuteAsync(sent.RecipientId, notification, cancellationToken);
        }
    }
}
