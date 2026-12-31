using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Notifications;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Notifications;

public static class NotificationTrialEndpoints
{
    public static IEndpointRouteBuilder MapNotificationTrialEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapAdminGroup().MapPost("/notifications/trial", TryAsync)
            .WithName("TryNotification")
            .ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<NotificationTrialResponse>> TryAsync(
        NotificationTrialBody body,
        ClaimsPrincipal user,
        TryNotification tryNotification)
    {
        var (devices, reached, isMuted) = await tryNotification.ExecuteAsync(
            user.GetMemberId(),
            body.Kind,
            body.IsSeveral);
        return TypedResults.Ok(new NotificationTrialResponse(devices, reached, isMuted));
    }
}
