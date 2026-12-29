using System.Net.Mime;
using System.Security.Cryptography;
using Decaps.Api.Errors;
using Decaps.Application.Additions;
using Decaps.Domain.Photos;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.Net.Http.Headers;

namespace Decaps.Api.Photos;

internal static class PhotoAnswers
{
    private const string CheckedAtEachReading = "private, no-cache";
    private const string ForMembers = "private, max-age=86400, immutable";
    private const string ForEveryoneAndForGood = "public, max-age=31536000, immutable";

    public static Results<FileContentHttpResult, ProblemHttpResult> Show(this HttpContext context, Photo? photo) =>
        context.Show(photo, CheckedAtEachReading);

    public static Results<FileContentHttpResult, ProblemHttpResult> ShowOwn(
        this HttpContext context,
        OwnPhoto? own,
        string? version) =>
        own?.Name.Value == version ? context.ShowToMembers(own?.Content) : context.Show(own?.Content);

    public static Results<FileContentHttpResult, ProblemHttpResult> ShowToMembers(this HttpContext context, Photo? photo) =>
        context.Show(photo, ForMembers);

    public static Results<FileContentHttpResult, ProblemHttpResult> ShowToEveryone(this HttpContext context, Photo? photo) =>
        context.Show(photo, ForEveryoneAndForGood);

    public static RouteHandlerBuilder ProducesPhoto(this RouteHandlerBuilder route) =>
        route
            .Produces(StatusCodes.Status200OK, contentType: MediaTypeNames.Image.Webp, additionalContentTypes: MediaTypeNames.Image.Jpeg)
            .ProducesApiProblem(StatusCodes.Status404NotFound);

    private static Results<FileContentHttpResult, ProblemHttpResult> Show(this HttpContext context, Photo? photo, string cache)
    {
        if (photo is null)
        {
            return ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);
        }

        context.Response.Headers.CacheControl = cache;
        context.Response.Headers.XContentTypeOptions = "nosniff";
        return TypedResults.Bytes(photo.Content, photo.MediaType, entityTag: TagOf(photo));
    }

    private static EntityTagHeaderValue TagOf(Photo photo) =>
        new($"\"{Convert.ToHexString(SHA256.HashData(photo.Content.Span))}\"");
}
