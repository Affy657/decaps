using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public sealed record KeptApproval(ReceivedNotificationId Id, Notification Approval);
