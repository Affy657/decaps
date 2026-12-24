using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Reviews;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Reviews;

public static class ReportEndpoints
{
    public static IEndpointRouteBuilder MapReportEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/members/{username}/reports", ReportAsync).WithName("ReportMember").ProducesChangeProblems();
        var admin = routes.MapAdminGroup();
        admin.MapPut("/reports/{report}/approval", ApproveAsync).WithName("ApproveReport").ProducesChangeProblems();
        admin.MapPut("/reports/{report}/rejection", RejectAsync).WithName("RejectReport").ProducesChangeProblems();
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> ReportAsync(
        string username,
        ReportBody body,
        ClaimsPrincipal user,
        IReports reports,
        CancellationToken cancellationToken)
    {
        if (!Username.TryCreate(username, out var reported))
        {
            return UnknownMember();
        }

        return await reports.ReportAsync(user.GetMemberId(), reported, body.Subject, cancellationToken) switch
        {
            ReportResult.Reported => TypedResults.NoContent(),
            ReportResult.Yourself =>
                ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.CannotReportYourself),
            _ => UnknownMember(),
        };
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> ApproveAsync(
        Guid report,
        IReportReview review,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await review.ApproveAsync(new ReportId(report), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RejectAsync(
        Guid report,
        IReportReview review,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await review.RejectAsync(new ReportId(report), cancellationToken));

    private static ProblemHttpResult UnknownMember() =>
        ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownMember);
}
