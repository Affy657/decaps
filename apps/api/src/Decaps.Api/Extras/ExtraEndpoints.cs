using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Extras;
using Decaps.Domain.Extras;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Extras;

public static class ExtraEndpoints
{
    private const string ExtrasPath = "/me/extras";
    private const string ExtraPath = ExtrasPath + "/{extra}";

    public static IEndpointRouteBuilder MapExtraEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet(ExtrasPath, ReadAsync)
            .WithName("ReadExtras")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPut(ExtraPath, CollectAsync)
            .WithName("CollectExtra")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapDelete(ExtraPath, RemoveAsync)
            .WithName("RemoveExtra")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        return routes;
    }

    private static async Task<Ok<IReadOnlyList<OwnedExtraResponse>>> ReadAsync(
        ClaimsPrincipal user,
        IExtraStore extras,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(OwnedExtraResponse.From(await extras.ReadOwnedAsync(user.GetMemberId(), cancellationToken)));

    private static async Task<Results<Ok<IReadOnlyList<OwnedExtraResponse>>, ProblemHttpResult>> CollectAsync(
        Guid extra,
        ExtraBody body,
        ClaimsPrincipal user,
        CollectExtra collectExtra,
        CancellationToken cancellationToken)
    {
        if (!body.TryRead(out var opinion))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);
        }

        return await collectExtra.ExecuteAsync(user.GetMemberId(), new ExtraId(extra), opinion, cancellationToken) is { } owned
            ? TypedResults.Ok(OwnedExtraResponse.From(owned))
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> RemoveAsync(
        Guid extra,
        ClaimsPrincipal user,
        IExtraStore extras,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(
            await extras.RemoveAsync(user.GetMemberId(), new ExtraId(extra), cancellationToken));
}
