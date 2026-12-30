using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Reviews;

public static class CorrectionEndpoints
{
    public static IEndpointRouteBuilder MapCorrectionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/codes/{gtin}/claims", ClaimAsync).WithName("ClaimCode").ProducesLimitedChangeProblems();
        routes.MapPut("/codes/{gtin}/format", CorrectFormatAsync)
            .WithName("CorrectFormat")
            .ProducesChangeProblems()
            .ProducesApiProblem(StatusCodes.Status403Forbidden);
        routes.MapPost("/beers/{beer}/change-requests", SuggestAsync)
            .WithName("SuggestChange")
            .ProducesLimitedChangeProblems();
        return routes;
    }

    private static void ProducesLimitedChangeProblems(this RouteHandlerBuilder route) =>
        route
            .ProducesChangeProblems()
            .ProducesApiProblem(StatusCodes.Status403Forbidden)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests);

    private static async Task<Results<NoContent, ProblemHttpResult>> ClaimAsync(
        string gtin,
        ClaimBody body,
        ClaimsPrincipal user,
        ICorrections corrections,
        CancellationToken cancellationToken) =>
        Gtin.TryCreate(gtin, out var code) && body.ToRightBeer() is { } right
            ? ApiAnswers.AnswerOf(await corrections.ClaimAsync(user.GetMemberId(), code, right, cancellationToken))
            : ApiAnswers.BadRequest();

    private static async Task<Results<NoContent, ProblemHttpResult>> CorrectFormatAsync(
        string gtin,
        FormatBody body,
        ClaimsPrincipal user,
        ICorrections corrections,
        CancellationToken cancellationToken) =>
        Gtin.TryCreate(gtin, out var code)
            ? ApiAnswers.AnswerOf(
                await corrections.CorrectFormatAsync(user.GetMemberId(), code, body.Format, cancellationToken))
            : ApiAnswers.BadRequest();

    private static async Task<Results<NoContent, ProblemHttpResult>> SuggestAsync(
        Guid beer,
        ChangeRequestBody body,
        ClaimsPrincipal user,
        ICorrections corrections,
        CancellationToken cancellationToken) =>
        body.ToCorrections() is { } right
            ? ApiAnswers.AnswerOf(
                await corrections.SuggestAsync(user.GetMemberId(), new BeerId(beer), right, cancellationToken))
            : ApiAnswers.BadRequest();
}
