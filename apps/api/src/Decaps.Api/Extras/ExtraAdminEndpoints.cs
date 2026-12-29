using System.Net.Mime;
using Decaps.Api.Beers;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Api.Reviews;
using Decaps.Application.Extras;
using Decaps.Domain.Extras;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace Decaps.Api.Extras;

public static class ExtraAdminEndpoints
{
    public static IEndpointRouteBuilder MapExtraAdminEndpoints(this IEndpointRouteBuilder routes)
    {
        var admin = routes.MapAdminGroup();
        admin.MapGet("/extra-additions/{extraAddition}/photo", ReadPhotoAsync)
            .WithName("ReadExtraAdditionPhoto")
            .ProducesPhoto()
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        admin.MapPut("/extra-additions/{extraAddition}/approval", ApproveAsync)
            .WithName("ApproveExtra")
            .ProducesChangeProblems();
        admin.MapPut("/extra-additions/{extraAddition}/rejection", RejectAsync)
            .WithName("RejectExtra")
            .RequireRecentProofWhen<RejectionBody>(body => body.Strike is not null)
            .ProducesChangeProblems();
        admin.MapPut("/extras/{extra}/photo", ReplacePhotoAsync)
            .WithName("ReplaceExtraPhoto")
            .Accepts<CatalogPhotoForm>(MediaTypeNames.Multipart.FormData)
            .WithMetadata(new RequestSizeLimitAttribute(SentPhotos.MaximumWeight))
            .ProducesChangeProblems();
        return routes;
    }

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadPhotoAsync(
        Guid extraAddition,
        ReadExtraPhoto readExtraPhoto,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.Show(await readExtraPhoto.OfAdditionAsync(new ExtraAdditionId(extraAddition), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> ApproveAsync(
        Guid extraAddition,
        ExtraLabelBody body,
        IExtraReview review,
        CancellationToken cancellationToken) =>
        body.ToLabel() is { } label
            ? ApiAnswers.AnswerOf(
                await review.ApproveAsync(new ExtraAdditionId(extraAddition), label, cancellationToken))
            : ApiAnswers.BadRequest();

    private static async Task<Results<NoContent, ProblemHttpResult>> RejectAsync(
        Guid extraAddition,
        RejectionBody? body,
        RejectExtra rejectExtra,
        CancellationToken cancellationToken) =>
        ApiAnswers.AnswerOf(
            await rejectExtra.ExecuteAsync(new ExtraAdditionId(extraAddition), body?.Strike, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> ReplacePhotoAsync(
        Guid extra,
        CatalogPhotoForm form,
        ReplaceExtraPhoto replaceExtraPhoto,
        CancellationToken cancellationToken) =>
        await form.ReadPhotoAsync(cancellationToken) is { } photo
            ? ApiAnswers.AnswerOf(await replaceExtraPhoto.ExecuteAsync(new ExtraId(extra), photo, cancellationToken))
            : ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidPhoto);
}
