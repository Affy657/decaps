using System.Net.Mime;
using System.Security.Cryptography;
using Decaps.Api.Errors;
using Decaps.Domain.Photos;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.Net.Http.Headers;

namespace Decaps.Api.Additions;

internal static class PhotoAnswers
{
    private const string CheckedAtEachReading = "private, no-cache";

    public static Results<FileContentHttpResult, ProblemHttpResult> Show(this HttpContext context, Photo? photo)
    {
        if (photo is null)
        {
            return ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);
        }

        context.Response.Headers.CacheControl = CheckedAtEachReading;
        context.Response.Headers.XContentTypeOptions = "nosniff";
        return TypedResults.Bytes(photo.Content, photo.MediaType, entityTag: TagOf(photo));
    }

    public static void ProducesPhoto(this RouteHandlerBuilder route) =>
        route
            .Produces(StatusCodes.Status200OK, contentType: MediaTypeNames.Image.Webp, additionalContentTypes: MediaTypeNames.Image.Jpeg)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);

    private static EntityTagHeaderValue TagOf(Photo photo) =>
        new($"\"{Convert.ToHexString(SHA256.HashData(photo.Content.Span))}\"");
}
