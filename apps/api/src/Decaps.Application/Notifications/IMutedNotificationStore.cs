using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public interface IMutedNotificationStore
{
    Task<IReadOnlyCollection<NotificationKind>> ReadAsync(MemberId member, CancellationToken cancellationToken);

    Task ReplaceAsync(MutedNotifications muted, CancellationToken cancellationToken);
}
