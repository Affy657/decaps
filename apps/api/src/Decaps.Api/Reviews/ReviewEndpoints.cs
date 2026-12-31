using Decaps.Api.Additions;
using Decaps.Api.Errors;
using Decaps.Api.Extras;
using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Application.Additions;
using Decaps.Application.Extras;
using Decaps.Application.Notifications;
using Decaps.Application.Reviews;
using Decaps.Domain.Additions;
using Decaps.Domain.Reviews;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Reviews;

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
        admin.MapGet("/additions/{addition}/photo", ReadPhotoAsync).WithName("ReadAdditionPhoto").ProducesPhoto().ProducesApiProblem(StatusCodes.Status401Unauthorized);
        admin.MapGet("/additions/{addition}/back-photo", ReadBackPhotoAsync)
            .WithName("ReadAdditionBackPhoto")
            .ProducesPhoto()
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        admin.MapPut("/additions/{addition}/approval", ApproveAsync)
            .WithName("ApproveAddition")
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesChangeProblems();
        admin.MapPut("/additions/{addition}/rejection", RejectAsync)
            .WithName("RejectAddition")
            .RequireRecentProofWhen<RejectionBody>(body => body.Strike is not null)
            .ProducesChangeProblems();
        admin.MapPut("/claims/{claim}/approval", ApproveClaimAsync)
            .WithName("ApproveClaim")
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesChangeProblems();
        admin.MapPut("/claims/{claim}/rejection", RejectClaimAsync).WithName("RejectClaim").ProducesChangeProblems();
        admin.MapPut("/change-requests/{changeRequest}/approval", ApproveChangeAsync)
            .WithName("ApproveChange")
            .ProducesChangeProblems();
        admin.MapPut("/change-requests/{changeRequest}/rejection", RejectChangeAsync)
            .WithName("RejectChange")
            .RequireRecentProofWhen<RejectionBody>(body => body.Strike is not null)
            .ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<ReviewsResponse>> ReadAsync(
        ExamineAdditions examineAdditions,
        IExtraReview extraReview,
        ICorrectionReview corrections,
        IReportReview reportReview,
        IFeedbackReview feedbackReview,
        IContributors contributors,
        CancellationToken cancellationToken)
    {
        var additions = await examineAdditions.ExecuteAsync(QueueLimit, cancellationToken);
        var extras = await extraReview.ReadQueueAsync(QueueLimit, cancellationToken);
        var claims = await corrections.ReadClaimsAsync(QueueLimit, cancellationToken);
        var changes = await corrections.ReadChangesAsync(QueueLimit, cancellationToken);
        var reports = await reportReview.ReadReportsAsync(QueueLimit, cancellationToken);
        var feedback = await feedbackReview.ReadFeedbackAsync(QueueLimit, cancellationToken);
        var suspended = await contributors.ReadSuspendedAsync(QueueLimit, cancellationToken);
        return TypedResults.Ok(new ReviewsResponse(
            [.. additions.Select(AdditionToCheckResponse.From)],
            [.. extras.Select(ExtraToCheckResponse.From)],
            [.. claims.Select(ClaimToCheckResponse.From)],
            [.. changes.Select(ChangeToCheckResponse.From)],
            [.. reports.Select(ReportToCheckResponse.From)],
            [.. feedback.Select(FeedbackToCheckResponse.From)],
            [.. SuspendedMemberResponse.From(suspended)]));
    }

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadPhotoAsync(
        Guid addition,
        ReadAdditionPhoto readAdditionPhoto,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.Show(await readAdditionPhoto.ExecuteAsync(new AdditionId(addition), cancellationToken));

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadBackPhotoAsync(
        Guid addition,
        ReadAdditionPhoto readAdditionPhoto,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.Show(await readAdditionPhoto.ExecuteOfBackAsync(new AdditionId(addition), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> ApproveAsync(
        Guid addition,
        IAdditionReview review,
        AnnounceApprovals announceApprovals,
        CancellationToken cancellationToken)
    {
        var change = await review.ApproveAsync(new AdditionId(addition), cancellationToken);
        await announceApprovals.ExecuteAsync(CancellationToken.None);
        return ApiAnswers.AnswerOf(change);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> RejectAsync(
        Guid addition,
        RejectionBody? body,
        RejectAddition rejectAddition,
        CancellationToken cancellationToken) =>
        ApiAnswers.AnswerOf(
            await rejectAddition.ExecuteAsync(new AdditionId(addition), body?.Strike, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> ApproveClaimAsync(
        Guid claim,
        ICorrectionReview corrections,
        CancellationToken cancellationToken) =>
        ApiAnswers.AnswerOf(await corrections.ApproveAsync(new CodeClaimId(claim), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RejectClaimAsync(
        Guid claim,
        ICorrectionReview corrections,
        CancellationToken cancellationToken) =>
        ApiAnswers.AnswerOf(await corrections.RejectAsync(new CodeClaimId(claim), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> ApproveChangeAsync(
        Guid changeRequest,
        AcceptedChangesBody body,
        ICorrectionReview corrections,
        AnnounceApprovals announceApprovals,
        CancellationToken cancellationToken)
    {
        var change = await corrections.ApproveAsync(new ChangeRequestId(changeRequest), body.Fields, cancellationToken);
        await announceApprovals.ExecuteAsync(CancellationToken.None);
        return ApiAnswers.AnswerOf(change);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> RejectChangeAsync(
        Guid changeRequest,
        RejectionBody? body,
        RejectChange rejectChange,
        CancellationToken cancellationToken) =>
        ApiAnswers.AnswerOf(
            await rejectChange.ExecuteAsync(new ChangeRequestId(changeRequest), body?.Strike, cancellationToken));
}
