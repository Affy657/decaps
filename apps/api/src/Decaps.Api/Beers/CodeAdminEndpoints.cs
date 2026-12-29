using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Beers;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Beers;

public static class CodeAdminEndpoints
{
    public static IEndpointRouteBuilder MapCodeAdminEndpoints(this IEndpointRouteBuilder routes)
    {
        var admin = routes.MapAdminGroup();
        admin.MapPut("/codes/{gtin}", CorrectAsync).WithName("CorrectCode").ProducesChangeProblems();
        admin.MapDelete("/codes/{gtin}", DetachAsync).WithName("DetachCode").RequireRecentProof().ProducesChangeProblems();
        admin.MapPut("/codes/{gtin}/replacement", ReplaceAsync)
            .WithName("ReplaceCode")
            .RequireRecentProof()
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesChangeProblems();
        admin.MapPut("/codes/{gtin}/beer", MoveAsync)
            .WithName("MoveCode")
            .RequireRecentProof()
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesChangeProblems();
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> CorrectAsync(
        string gtin,
        CodeBody body,
        ICatalogEditor catalog,
        CancellationToken cancellationToken) =>
        Gtin.TryCreate(gtin, out var code) && body.ToCode(code) is { } corrected
            ? ApiAnswers.AnswerOf(await catalog.CorrectAsync(corrected, cancellationToken))
            : ApiAnswers.BadRequest();

    private static async Task<Results<NoContent, ProblemHttpResult>> DetachAsync(
        string gtin,
        ICatalogEditor catalog,
        CancellationToken cancellationToken) =>
        Gtin.TryCreate(gtin, out var code)
            ? ApiAnswers.AnswerOf(await catalog.DetachAsync(code, cancellationToken))
            : ApiAnswers.BadRequest();

    private static async Task<Results<NoContent, ProblemHttpResult>> ReplaceAsync(
        string gtin,
        ReplacementBody body,
        ICodeEditor codes,
        AnnounceApprovals announceApprovals,
        CancellationToken cancellationToken)
    {
        if (!Gtin.TryCreate(gtin, out var misread) || !Gtin.TryCreate(body.Gtin, out var right))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidGtin);
        }

        if (misread == right)
        {
            return ApiAnswers.BadRequest();
        }

        var change = await codes.ReplaceAsync(misread, right, cancellationToken);
        await announceApprovals.ExecuteAsync(CancellationToken.None);
        return ApiAnswers.AnswerOf(change);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> MoveAsync(
        string gtin,
        CodeMoveBody body,
        ICodeEditor codes,
        CancellationToken cancellationToken)
    {
        if (!Gtin.TryCreate(gtin, out var code))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidGtin);
        }

        var beer = new BeerId(body.Beer);
        if (body.NewBeer is not { } described)
        {
            return ApiAnswers.AnswerOf(await codes.MoveAsync(code, beer, cancellationToken));
        }

        return described.ToBeer(beer) is { } split
            ? ApiAnswers.AnswerOf(await codes.MoveToNewBeerAsync(code, split, cancellationToken))
            : ApiAnswers.BadRequest();
    }
}
