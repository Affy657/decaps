using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Notifications;

public static class DeviceEndpoints
{
    private const string DevicePath = "/me/device";

    public static IEndpointRouteBuilder MapDeviceEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/me/push-key", ReadKey)
            .WithName("ReadPushKey")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPut(DevicePath, KeepAsync)
            .WithName("KeepDevice")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapDelete(DevicePath, RemoveAsync)
            .WithName("RemoveDevice")
            .OpenToSuspended()
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static Ok<PushKeyResponse> ReadKey(IPushKey key) => TypedResults.Ok(new PushKeyResponse(key.PublicKey));

    private static async Task<Results<NoContent, ProblemHttpResult>> KeepAsync(
        DeviceBody body,
        IDeviceStore devices,
        HttpRequest request,
        CancellationToken cancellationToken)
    {
        if (!Device.TryRegister(SessionOf(request), body.Address, body.PublicKey, body.Secret, out var device))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);
        }

        await devices.KeepAsync(device, cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<NoContent> RemoveAsync(
        IDeviceStore devices,
        HttpRequest request,
        CancellationToken cancellationToken)
    {
        await devices.RemoveAsync(SessionOf(request), cancellationToken);
        return TypedResults.NoContent();
    }

    private static SessionToken SessionOf(HttpRequest request) =>
        request.ReadSessionToken()
        ?? throw new InvalidOperationException("The route is open to visitors, so there is no session.");
}
