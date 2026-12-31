using Decaps.Api.Collections;
using Decaps.Application.Notifications;

namespace Decaps.Api.Notifications;

public sealed record RecapResponse(
    IReadOnlyList<NotificationResponse> Notifications,
    int EarnedExperience,
    ProgressResponse ProgressBefore,
    ProgressResponse Progress)
{
    public static RecapResponse From(Recap recap) => new(
        [.. recap.Notifications.Select(NotificationResponse.From)],
        recap.EarnedExperience,
        ProgressResponse.From(recap.ProgressBefore),
        ProgressResponse.From(recap.Progress));
}
