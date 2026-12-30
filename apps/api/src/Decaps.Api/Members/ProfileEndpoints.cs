using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Members;

public static class ProfileEndpoints
{
    public static IEndpointRouteBuilder MapProfileEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/me", CreateProfileAsync)
            .WithName("CreateProfile")
            .AllowAnonymous()
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status409Conflict);
        routes.MapGet("/me", ReadProfileAsync)
            .WithName("ReadProfile")
            .OpenToSuspended()
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/invitation", ReadInvitation)
            .WithName("ReadInvitation")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapDelete("/me", DeleteAccountAsync)
            .WithName("DeleteAccount")
            .OpenToSuspended()
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPatch("/me", EditProfileAsync)
            .WithName("EditProfile")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status409Conflict);
        return routes;
    }

    private static async Task<Results<Ok<ProfileResponse>, ProblemHttpResult>> CreateProfileAsync(
        NewProfileBody body,
        CreateProfile createProfile,
        IAdminList admins,
        TimeProvider time,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        if (!body.AdultConfirmed)
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.AdultsOnly);
        }

        if (!Username.TryChoose(body.Username, out var username))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidUsername);
        }

        if (context.Request.ReadSessionToken() is not { } token)
        {
            return ApiProblems.Problem(StatusCodes.Status401Unauthorized, ErrorCode.SignUpExpired);
        }

        var profile = new NewProfile(username, body.BadgeColor, body.Language);
        switch (await createProfile.ExecuteAsync(token, profile, context.Request.ReadDevice(), cancellationToken))
        {
            case CreateProfileResult.Created created:
                context.KeepSessionToken(created.Token, created.ExpiresAt);
                return TypedResults.Ok(ProfileResponse.From(created.Member, admins, time.GetUtcNow()));
            case CreateProfileResult.UsernameTaken:
                return ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.UsernameTaken);
            default:
                return ApiProblems.Problem(StatusCodes.Status401Unauthorized, ErrorCode.SignUpExpired);
        }
    }

    private static async Task<Ok<ProfileResponse>> ReadProfileAsync(
        ClaimsPrincipal user,
        IMemberStore members,
        IAdminList admins,
        TimeProvider time,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(ProfileResponse.From(
            await members.ReadAsync(user.GetMemberId(), cancellationToken),
            admins,
            time.GetUtcNow()));

    private static Ok<InvitationResponse> ReadInvitation(IInvitation invitation) =>
        TypedResults.Ok(new InvitationResponse(invitation.Code));

    private static async Task<NoContent> DeleteAccountAsync(
        ClaimsPrincipal user,
        IMemberStore members,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        await members.RemoveAsync(user.GetMemberId(), cancellationToken);
        context.ForgetSessionToken();
        return TypedResults.NoContent();
    }

    private static async Task<Results<Ok<ProfileResponse>, ProblemHttpResult>> EditProfileAsync(
        ProfileChangesBody body,
        ClaimsPrincipal user,
        EditProfile editProfile,
        IAdminList admins,
        TimeProvider time,
        CancellationToken cancellationToken)
    {
        Username? username = Username.TryChoose(body.Username, out var chosen) ? chosen : null;
        if (body.Username is not null && username is null)
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidUsername);
        }

        if (!ProfileDescription.TryCreate(body.Description, out var written))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidDescription);
        }

        ProfileDescription? description = body.Description is null ? null : written;
        var changes = new ProfileChanges(
            username,
            body.BadgeColor,
            body.Language,
            description,
            body.InWorldLeaderboard);
        return await editProfile.ExecuteAsync(user.GetMemberId(), changes, cancellationToken)
            is EditProfileResult.Edited edited
            ? TypedResults.Ok(ProfileResponse.From(edited.Member, admins, time.GetUtcNow()))
            : ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.UsernameTaken);
    }
}
