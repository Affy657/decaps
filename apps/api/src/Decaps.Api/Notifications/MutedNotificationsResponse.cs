using Decaps.Domain.Notifications;

namespace Decaps.Api.Notifications;

public sealed record MutedNotificationsResponse(IReadOnlyCollection<NotificationKind> Kinds);
