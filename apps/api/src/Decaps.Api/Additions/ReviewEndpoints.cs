using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Additions;

public static class ReviewEndpoints
{
    private const int QueueLimit = 100;

    public static IEndpointRouteBuilder MapReviewEndpoints(this IEndpointRouteBuilder routes)
    {
        var admin = routes.MapAdminGroup();
        admin.MapGet("/reviews", ReadAsync)
            .WithName("ReadReviews")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        admin.MapGet("/additions/{addition}/photo", ReadPhotoAsync).WithName("ReadAdditionPhoto").ProducesPhoto();
        admin.MapPut("/additions/{addition}/approval", ApproveAsync)
            .WithName("ApproveAddition")
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesChangeProblems();
        admin.MapPut("/additions/{addition}/rejection", RejectAsync).WithName("RejectAddition").ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<ReviewsResponse>> ReadAsync(IAdditionReview review, CancellationToken cancellationToken)
    {
        var additions = await review.ReadQueueAsync(QueueLimit, cancellationToken);
        return TypedResults.Ok(new ReviewsResponse([.. additions.Select(AdditionToCheckResponse.From)]));
    }

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadPhotoAsync(
        Guid addition,
        ReadAdditionPhoto readAdditionPhoto,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.Show(await readAdditionPhoto.ExecuteAsync(new AdditionId(addition), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> ApproveAsync(
        Guid addition,
        IAdditionReview review,
        CancellationToken cancellationToken) =>
        ApiAnswers.AnswerOf(await review.ApproveAsync(new AdditionId(addition), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RejectAsync(
        Guid addition,
        IAdditionReview review,
        CancellationToken cancellationToken) =>
        ApiAnswers.AnswerOf(await review.RejectAsync(new AdditionId(addition), cancellationToken));
}
