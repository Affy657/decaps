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
        change switch
        {
            CatalogChange.BeerToCheck => ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.BeerToCheck),
            CatalogChange.CodeTaken => ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.CodeTaken),
            CatalogChange.OnlyOneAlcoholFree =>
                ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.OnlyOneAlcoholFree),
            CatalogChange.Blocked => ApiProblems.Problem(StatusCodes.Status403Forbidden, ErrorCode.AdditionsBlocked),
            CatalogChange.TooMany =>
                ApiProblems.Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyCorrections),
            _ => DoneOrNotFound(change == CatalogChange.Done),
        };

    public static Results<NoContent, ProblemHttpResult> BadRequest() =>
        ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);

    public static RouteHandlerBuilder ProducesChangeProblems(this RouteHandlerBuilder route) =>
        route
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
}
