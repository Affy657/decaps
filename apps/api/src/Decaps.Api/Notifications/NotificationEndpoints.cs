using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Notifications;
using Decaps.Domain.Notifications;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Notifications;

public static class NotificationEndpoints
{
    private const string MutedPath = "/me/notifications/muted";

    public static IEndpointRouteBuilder MapNotificationEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/me/notifications", ReadAsync)
            .WithName("ReadNotifications")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/notifications/new", CountNewAsync)
            .WithName("CountNewNotifications")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/recap", ReadRecapAsync)
            .WithName("ReadRecap")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPut("/me/notifications/seen", SeeAsync)
            .WithName("SeeNotifications")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet(MutedPath, ReadMutedAsync)
            .WithName("ReadMutedNotifications")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPut(MutedPath, MuteAsync)
            .WithName("MuteNotifications")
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

    private static async Task<Ok<RecapResponse>> ReadRecapAsync(
        ClaimsPrincipal user,
        ReadRecap readRecap,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(RecapResponse.From(await readRecap.ExecuteAsync(user.GetMemberId(), cancellationToken)));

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

    private static async Task<Ok<MutedNotificationsResponse>> ReadMutedAsync(
        ClaimsPrincipal user,
        IMutedNotificationStore muted,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(new MutedNotificationsResponse(await muted.ReadAsync(user.GetMemberId(), cancellationToken)));

    private static async Task<NoContent> MuteAsync(
        MutedNotificationsBody body,
        ClaimsPrincipal user,
        IMutedNotificationStore muted,
        CancellationToken cancellationToken)
    {
        await muted.ReplaceAsync(MutedNotifications.Of(user.GetMemberId(), body.Kinds), cancellationToken);
        return TypedResults.NoContent();
    }
}
