using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Members;

public static class OwnSessionEndpoints
{
    public static IEndpointRouteBuilder MapOwnSessionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/me/sessions", ReadAsync)
            .WithName("ReadOwnSessions")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapDelete("/me/sessions", CloseOthersAsync)
            .WithName("CloseOtherSessions")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapDelete("/me/sessions/{session}", CloseAsync)
            .WithName("CloseOwnSession")
            .ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<IReadOnlyList<OwnSessionResponse>>> ReadAsync(
        ClaimsPrincipal user,
        ISessionStore sessions,
        TimeProvider time,
        HttpRequest request,
        CancellationToken cancellationToken)
    {
        var own = await sessions.ReadOwnAsync(user.GetMemberId(), time.GetUtcNow(), cancellationToken);
        var current = request.ReadSessionToken();
        return TypedResults.Ok<IReadOnlyList<OwnSessionResponse>>(
            [.. own.Select(session => OwnSessionResponse.From(session, current)).OrderByDescending(session => session.IsCurrent)]);
    }

    private static async Task<NoContent> CloseOthersAsync(
        ClaimsPrincipal user,
        ISessionStore sessions,
        HttpRequest request,
        CancellationToken cancellationToken)
    {
        if (request.ReadSessionToken() is { } current)
        {
            await sessions.RemoveOthersAsync(user.GetMemberId(), current, cancellationToken);
        }

        return TypedResults.NoContent();
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> CloseAsync(
        Guid session,
        ClaimsPrincipal user,
        CloseOwnSession closeOwnSession,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(
            await closeOwnSession.ExecuteAsync(user.GetMemberId(), new SessionId(session), cancellationToken));
}
