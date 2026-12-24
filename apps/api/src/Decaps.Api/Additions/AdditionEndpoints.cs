using System.Net.Mime;
using System.Security.Claims;
using System.Security.Cryptography;
using Decaps.Api.Collections;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Photos;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Net.Http.Headers;

namespace Decaps.Api.Additions;

public static class AdditionEndpoints
{
    private const string CheckedAtEachReading = "private, no-cache";

    public static IEndpointRouteBuilder MapAdditionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/codes", AddAsync)
            .WithName("AddUnknownBeer")
            .Accepts<AdditionForm>(MediaTypeNames.Multipart.FormData)
            .WithMetadata(new RequestSizeLimitAttribute(AdditionForm.MaximumWeight))
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests);
        routes.MapGet("/me/collection/{beer}/photo", ReadPhotoAsync)
            .WithName("ReadOwnPhoto")
            .Produces(StatusCodes.Status200OK, contentType: MediaTypeNames.Image.Webp, additionalContentTypes: MediaTypeNames.Image.Jpeg)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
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
            AdditionResult.UnknownBeer => ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownBeer),
            _ => ApiProblems.Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyAdditions),
        };
    }

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadPhotoAsync(
        Guid beer,
        ClaimsPrincipal user,
        ReadOwnPhoto readOwnPhoto,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        if (await readOwnPhoto.ExecuteAsync(user.GetMemberId(), new BeerId(beer), cancellationToken) is not { } photo)
        {
            return ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);
        }

        context.Response.Headers.CacheControl = CheckedAtEachReading;
        context.Response.Headers.XContentTypeOptions = "nosniff";
        return TypedResults.Bytes(photo.Content, photo.MediaType, entityTag: TagOf(photo));
    }

    private static EntityTagHeaderValue TagOf(Photo photo) =>
        new($"\"{Convert.ToHexString(SHA256.HashData(photo.Content.Span))}\"");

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
