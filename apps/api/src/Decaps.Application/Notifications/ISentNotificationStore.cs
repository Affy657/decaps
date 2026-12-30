using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public interface ISentNotificationStore
{
    Task<bool> TryKeepAsync(SentNotification sent, CancellationToken cancellationToken);
}
