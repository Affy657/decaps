using Decaps.Application.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Errors;

internal static class ApiAnswers
{
    public static Results<NoContent, ProblemHttpResult> DoneOrNotFound(bool isFound) =>
        isFound
            ? TypedResults.NoContent()
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);

    public static Results<NoContent, ProblemHttpResult> AnswerOf(CatalogChange change) =>
        change == CatalogChange.BeerToCheck
            ? ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.BeerToCheck)
            : DoneOrNotFound(change == CatalogChange.Done);

    public static Results<NoContent, ProblemHttpResult> BadRequest() =>
        ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);

    public static void ProducesChangeProblems(this RouteHandlerBuilder route) =>
        route
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
}
