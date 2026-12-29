using System.Net.Mime;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Application.Beers;
using Decaps.Application.Notifications;
using Decaps.Application.Photos;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace Decaps.Api.Beers;

public static class CatalogAdminEndpoints
{
    public static IEndpointRouteBuilder MapCatalogAdminEndpoints(this IEndpointRouteBuilder routes)
    {
        var admin = routes.MapAdminGroup();
        admin.MapGet("/beers", SearchAsync)
            .WithName("SearchCatalogEntries")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        admin.MapGet("/beers/{beer}", ReadAsync)
            .WithName("ReadCatalogBeer")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        admin.MapPost("/beers", CreateBeerAsync)
            .WithName("CreateBeer")
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesChangeProblems();
        admin.MapPut("/beers/{beer}", CorrectBeerAsync).WithName("CorrectBeer").ProducesChangeProblems();
        admin.MapPut("/beers/{beer}/formats/{format}/photo", ReplacePhotoAsync)
            .WithName("ReplaceCatalogPhoto")
            .Accepts<CatalogPhotoForm>(MediaTypeNames.Multipart.FormData)
            .WithMetadata(new RequestSizeLimitAttribute(SentPhotos.MaximumWeight))
            .ProducesChangeProblems();
        admin.MapDelete("/beers/{beer}", DeleteBeerAsync).WithName("DeleteBeer").RequireRecentProof().ProducesChangeProblems();
        admin.MapPost("/beers/merge", MergeBeersAsync)
            .WithName("MergeBeers")
            .RequireRecentProof()
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<IEnumerable<CatalogEntryResponse>>> SearchAsync(
        string? search,
        SearchCatalogEntries searchCatalogEntries,
        CancellationToken cancellationToken) =>
        TypedResults.Ok((await searchCatalogEntries.ExecuteAsync(search, cancellationToken)).Select(CatalogEntryResponse.From));

    private static async Task<Results<Ok<CatalogBeerResponse>, ProblemHttpResult>> ReadAsync(
        Guid beer,
        ICatalogEditor catalog,
        CancellationToken cancellationToken) =>
        await catalog.ReadAsync(new BeerId(beer), cancellationToken) is { } known
            ? TypedResults.Ok(CatalogBeerResponse.From(known))
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);

    private static async Task<Results<NoContent, ProblemHttpResult>> ReplacePhotoAsync(
        Guid beer,
        string format,
        CatalogPhotoForm form,
        ReplaceCatalogPhoto replaceCatalogPhoto,
        CancellationToken cancellationToken)
    {
        if (!EnumNames.TryRead<BeerFormat>(format, out var photographed))
        {
            return ApiAnswers.AnswerOf(CatalogChange.NotFound);
        }

        return await form.ReadPhotoAsync(cancellationToken) is { } photo
            ? ApiAnswers.AnswerOf(
                await replaceCatalogPhoto.ExecuteAsync(new BeerId(beer), photographed, photo, cancellationToken))
            : ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidPhoto);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> CreateBeerAsync(
        NewBeerBody body,
        ICatalogEditor catalog,
        CancellationToken cancellationToken)
    {
        var id = new BeerId(body.Id);
        if (body.Beer.ToBeer(id) is not { } beer)
        {
            return ApiAnswers.BadRequest();
        }

        if (body.Code is not { } typed)
        {
            return ApiAnswers.AnswerOf(await catalog.AddAsync(beer, code: null, cancellationToken));
        }

        if (!Gtin.TryCreate(typed.Gtin, out var gtin))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidGtin);
        }

        return typed.ToCode(gtin, id) is { } code
            ? ApiAnswers.AnswerOf(await catalog.AddAsync(beer, code, cancellationToken))
            : ApiAnswers.BadRequest();
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> CorrectBeerAsync(
        Guid beer,
        BeerBody body,
        ICatalogEditor catalog,
        CancellationToken cancellationToken) =>
        body.ToBeer(new BeerId(beer)) is { } corrected
            ? ApiAnswers.AnswerOf(await catalog.CorrectAsync(corrected, cancellationToken))
            : ApiAnswers.BadRequest();

    private static async Task<Results<NoContent, ProblemHttpResult>> DeleteBeerAsync(
        Guid beer,
        ICatalogEditor catalog,
        CancellationToken cancellationToken) =>
        ApiAnswers.AnswerOf(await catalog.DeleteAsync(new BeerId(beer), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> MergeBeersAsync(
        MergeBody body,
        ICatalogEditor catalog,
        AnnounceApprovals announceApprovals,
        CancellationToken cancellationToken)
    {
        if (body.Kept == body.Duplicate)
        {
            return ApiAnswers.BadRequest();
        }

        var change = await catalog.MergeAsync(new BeerId(body.Kept), new BeerId(body.Duplicate), cancellationToken);
        await announceApprovals.ExecuteAsync(CancellationToken.None);
        return ApiAnswers.AnswerOf(change);
    }
}
