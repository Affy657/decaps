using Decaps.Domain.Collections;

namespace Decaps.Application.Notifications;

public sealed record Recap(IReadOnlyList<ShownNotification> Notifications, Progress Progress)
{
    public int EarnedExperience => Notifications.Sum(notification => notification.EarnedExperience);

    public Progress ProgressBefore => Progress.Before(EarnedExperience);
}
