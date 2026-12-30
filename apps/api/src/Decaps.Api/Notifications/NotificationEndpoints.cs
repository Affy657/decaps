using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Notifications;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Notifications;

public static class NotificationEndpoints
{
    public static IEndpointRouteBuilder MapNotificationEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/me/notifications", ReadAsync)
            .WithName("ReadNotifications")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/notifications/new", CountNewAsync)
            .WithName("CountNewNotifications")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPut("/me/notifications/seen", SeeAsync)
            .WithName("SeeNotifications")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static async Task<Ok<NotificationResponse[]>> ReadAsync(
        ClaimsPrincipal user,
        IReceivedNotificationStore received,
        CancellationToken cancellationToken)
    {
        var shown = await received.ReadAsync(user.GetMemberId(), cancellationToken);
        return TypedResults.Ok(shown.Select(NotificationResponse.From).ToArray());
    }

    private static async Task<Ok<NewNotificationsResponse>> CountNewAsync(
        ClaimsPrincipal user,
        IReceivedNotificationStore received,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(new NewNotificationsResponse(
            await received.CountNewAsync(user.GetMemberId(), cancellationToken)));

    private static async Task<NoContent> SeeAsync(
        SeenNotificationsBody body,
        ClaimsPrincipal user,
        IReceivedNotificationStore received,
        TimeProvider time,
        CancellationToken cancellationToken)
    {
        await received.SeeAsync(
            user.GetMemberId(),
            body.Until.ToUniversalTime(),
            time.GetUtcNow(),
            cancellationToken);
        return TypedResults.NoContent();
    }
}
