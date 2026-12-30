using Decaps.Domain.Notifications;

namespace Decaps.Api.Notifications;

public sealed record MutedNotificationsBody(IReadOnlyList<NotificationKind> Kinds);
