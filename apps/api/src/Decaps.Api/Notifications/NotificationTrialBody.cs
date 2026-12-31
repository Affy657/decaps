using Decaps.Domain.Notifications;

namespace Decaps.Api.Notifications;

public sealed record NotificationTrialBody(NotificationKind Kind, bool IsSeveral = false);
