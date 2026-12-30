using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Domain.Notifications;

public sealed class ReceivedNotification
{
    public static readonly TimeSpan Memory = TimeSpan.FromDays(30);

    private ReceivedNotification()
    {
    }

    public ReceivedNotificationId Id { get; private init; }

    public MemberId RecipientId { get; private init; }

    public NotificationKind Kind { get; private init; }

    public MemberId? SenderId { get; private init; }

    public BeerId? BeerId { get; private init; }

    public DateTimeOffset ReceivedAt { get; private init; }

    public static ReceivedNotification Of(Notification notification, MemberId recipient, DateTimeOffset at) => new()
    {
        Id = new ReceivedNotificationId(Guid.CreateVersion7()),
        RecipientId = recipient,
        Kind = notification.Kind,
        SenderId = notification.From?.Id,
        BeerId = notification.About,
        ReceivedAt = at,
    };
}
