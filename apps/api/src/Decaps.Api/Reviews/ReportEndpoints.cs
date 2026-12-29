using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Api.Photos;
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
        admin.MapGet("/reports/{report}/photo", ReadPhotoAsync)
            .WithName("ReadReportedPhoto")
            .ProducesPhoto()
            .ProducesChangeProblems();
        admin.MapPut("/reports/{report}/approval", ApproveAsync)
            .WithName("ApproveReport")
            .RequireRecentProofWhen<ReportApprovalBody>(body => body.Strike is not null)
            .ProducesChangeProblems();
        admin.MapPut("/reports/{report}/rejection", RejectAsync)
            .WithName("RejectReport")
            .RequireRecentProofWhen<ReportRejectionBody>(body => body.IsAbusive)
            .ProducesChangeProblems();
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

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadPhotoAsync(
        Guid report,
        ReadReportedPhoto readReportedPhoto,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.Show(await readReportedPhoto.ExecuteAsync(new ReportId(report), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> ApproveAsync(
        Guid report,
        ReportApprovalBody? body,
        DecideReport decideReport,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await decideReport.ApproveAsync(new ReportId(report), body?.Strike, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RejectAsync(
        Guid report,
        ReportRejectionBody? body,
        DecideReport decideReport,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await decideReport.RejectAsync(new ReportId(report), body?.IsAbusive ?? false, cancellationToken));

    private static ProblemHttpResult UnknownMember() =>
        ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownMember);
}
