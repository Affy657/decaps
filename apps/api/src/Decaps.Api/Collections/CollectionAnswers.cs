using Decaps.Api.Errors;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Collections;

internal static class CollectionAnswers
{
    public static Results<NoContent, ProblemHttpResult> DoneOrNotFound(bool isFound) =>
        isFound
            ? TypedResults.NoContent()
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);

    public static void ProducesChangeProblems(this RouteHandlerBuilder route) =>
        route
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
}
