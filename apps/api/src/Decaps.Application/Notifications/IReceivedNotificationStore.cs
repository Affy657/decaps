using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public interface IReceivedNotificationStore
{
    Task KeepAsync(IReadOnlyCollection<ReceivedNotification> received, CancellationToken cancellationToken);

    Task<IReadOnlyList<ShownNotification>> ReadAsync(MemberId recipient, CancellationToken cancellationToken);

    Task<int> CountNewAsync(MemberId recipient, CancellationToken cancellationToken);

    Task SeeAsync(MemberId recipient, DateTimeOffset until, DateTimeOffset at, CancellationToken cancellationToken);
}
