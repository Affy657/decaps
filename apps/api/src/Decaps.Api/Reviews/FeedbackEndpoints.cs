using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Reviews;
using Decaps.Domain.Reviews;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Reviews;

public static class FeedbackEndpoints
{
    public static IEndpointRouteBuilder MapFeedbackEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/me/feedback", SendAsync)
            .WithName("SendFeedback")
            .OpenToSuspended()
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests);
        routes.MapAdminGroup()
            .MapPut("/feedback/{feedback}/handling", HandleAsync)
            .WithName("HandleFeedback")
            .ProducesChangeProblems();
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> SendAsync(
        FeedbackBody body,
        ClaimsPrincipal user,
        SendFeedback sendFeedback,
        CancellationToken cancellationToken)
    {
        if (!FeedbackText.TryCreate(body.Text, out var text))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidFeedback);
        }

        return await sendFeedback.ExecuteAsync(user.GetMemberId(), body.Kind, text, cancellationToken)
            ? TypedResults.NoContent()
            : ApiProblems.Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyFeedback);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> HandleAsync(
        Guid feedback,
        IFeedbackReview review,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await review.HandleAsync(new FeedbackId(feedback), cancellationToken));
}
