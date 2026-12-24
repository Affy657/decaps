using System.Net.Mime;
using System.Security.Claims;
using Decaps.Api.Collections;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Application.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Photos;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace Decaps.Api.Additions;

public static class AdditionEndpoints
{
    public static IEndpointRouteBuilder MapAdditionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/codes", AddAsync)
            .WithName("AddUnknownBeer")
            .Accepts<AdditionForm>(MediaTypeNames.Multipart.FormData)
            .WithMetadata(new RequestSizeLimitAttribute(AdditionForm.MaximumWeight))
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status403Forbidden)
            .ProducesApiProblem(StatusCodes.Status404NotFound)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests);
        routes.MapGet("/me/collection/{beer}/photo", ReadPhotoAsync)
            .WithName("ReadOwnPhoto")
            .ProducesPhoto().ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static async Task<Results<Ok<ScanResponse>, ProblemHttpResult>> AddAsync(
        AdditionForm form,
        ClaimsPrincipal user,
        AddUnknownBeer addUnknownBeer,
        CancellationToken cancellationToken)
    {
        if (!Gtin.TryCreate(form.Gtin, out var code))
        {
            return Refuse(ErrorCode.InvalidGtin);
        }

        if (form.ScanId == Guid.Empty)
        {
            return Refuse(ErrorCode.Unexpected);
        }

        if (ChoiceOf(form) is not { } beer)
        {
            return Refuse(ErrorCode.InvalidBeerName);
        }

        if (await ReadAsync(form.Photo, cancellationToken) is not { } photo)
        {
            return Refuse(ErrorCode.InvalidPhoto);
        }

        var request = new AdditionRequest(user.GetMemberId(), new ScanId(form.ScanId), code, form.Format, beer, photo);
        return await addUnknownBeer.ExecuteAsync(request, cancellationToken) switch
        {
            AdditionResult.Scanned scanned => TypedResults.Ok(ScanResponse.From(scanned.Scan)),
            AdditionResult.Blocked => ApiProblems.Problem(StatusCodes.Status403Forbidden, ErrorCode.AdditionsBlocked),
            AdditionResult.UnknownBeer => ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownBeer),
            _ => ApiProblems.Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyAdditions),
        };
    }

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadPhotoAsync(
        Guid beer,
        ClaimsPrincipal user,
        ReadOwnPhoto readOwnPhoto,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.Show(await readOwnPhoto.ExecuteAsync(user.GetMemberId(), new BeerId(beer), cancellationToken));

    private static ProblemHttpResult Refuse(ErrorCode code) => ApiProblems.Problem(StatusCodes.Status400BadRequest, code);

    private static BeerChoice? ChoiceOf(AdditionForm form)
    {
        if (form.BeerId is { } known)
        {
            return new BeerChoice.Known(new BeerId(known));
        }

        return BeerName.TryCreate(form.Name, out var name) ? new BeerChoice.Named(name) : null;
    }

    private static async Task<Photo?> ReadAsync(IFormFile file, CancellationToken cancellationToken)
    {
        var content = new byte[file.Length];
        await using var sent = file.OpenReadStream();
        await sent.ReadExactlyAsync(content, cancellationToken);
        return Photo.TryCreate(content, out var photo) ? photo : null;
    }
}
