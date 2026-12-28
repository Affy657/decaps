using System.Net.Mime;
using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Photos;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace Decaps.Api.Members;

public static class ProfilePhotoEndpoints
{
    public static IEndpointRouteBuilder MapProfilePhotoEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPut("/me/photo", ReplaceAsync)
            .WithName("ReplaceProfilePhoto")
            .Accepts<ProfilePhotoForm>(MediaTypeNames.Multipart.FormData)
            .WithMetadata(new RequestSizeLimitAttribute(SentPhotos.MaximumWeight))
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapDelete("/me/photo", RemoveAsync)
            .WithName("RemoveProfilePhoto")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/profile-photos/{profilePhoto}", ReadAsync)
            .WithName("ReadProfilePhoto")
            .ProducesPhoto()
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    internal static string? AddressOf(PhotoName? photo) =>
        photo is { } name ? $"{ApiAddress.Base}/profile-photos/{name.Value}" : null;

    private static async Task<Results<Ok<ProfileResponse>, ProblemHttpResult>> ReplaceAsync(
        ProfilePhotoForm form,
        ClaimsPrincipal user,
        ShowProfilePhoto showProfilePhoto,
        IAdminList admins,
        TimeProvider time,
        CancellationToken cancellationToken) =>
        await form.Photo.ReadPhotoAsync(cancellationToken) is { } taken
        && await showProfilePhoto.ReplaceAsync(user.GetMemberId(), taken, cancellationToken) is { } member
            ? TypedResults.Ok(ProfileResponse.From(member, admins, time.GetUtcNow()))
            : ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidPhoto);

    private static async Task<NoContent> RemoveAsync(
        ClaimsPrincipal user,
        IProfilePhotoStore photos,
        CancellationToken cancellationToken)
    {
        await photos.ReplaceAsync(user.GetMemberId(), photo: null, cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadAsync(
        string profilePhoto,
        ShowProfilePhoto showProfilePhoto,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.ShowToMembers(await showProfilePhoto.ReadAsync(profilePhoto, cancellationToken));
}
