using Decaps.Api.Errors;
using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Friends;

public static class PublicProfileEndpoints
{
    public static IEndpointRouteBuilder MapPublicProfileEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/profiles/{username}", ReadAsync)
            .WithName("ReadPublicProfile")
            .AllowAnonymous()
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapGet($"/{{username:{OutsideTheApi.Name}}}", OpenPageAsync)
            .ExcludeFromDescription()
            .AllowAnonymous();
        return routes;
    }

    private static async Task<Results<Ok<PublicProfileResponse>, ProblemHttpResult>> ReadAsync(
        string username,
        IFriendStore friends,
        CancellationToken cancellationToken) =>
        await FindAsync(username, friends, cancellationToken) is { } profile
            ? TypedResults.Ok(PublicProfileResponse.From(profile))
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownMember);

    private static async Task<ContentHttpResult> OpenPageAsync(
        string username,
        string? invitation,
        IFriendStore friends,
        IWebPage webPage,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        var profile = await FindAsync(username, friends, cancellationToken);
        return await LinkPage.OpenAsync(
            webPage,
            context,
            app => profile is null ? null : Present(profile, invitation, app),
            cancellationToken);
    }

    private static LinkPreview Present(PublicProfile profile, string? invitation, Uri app) =>
        string.IsNullOrWhiteSpace(invitation)
            ? ProfilePreview.For(profile, app)
            : ProfilePreview.ForInvitation(profile, invitation, app);

    private static async Task<PublicProfile?> FindAsync(
        string username,
        IFriendStore friends,
        CancellationToken cancellationToken) =>
        Username.TryCreate(username, out var known) && !known.IsAddressOfTheApp
            ? await friends.ReadPublicProfileAsync(known, cancellationToken)
            : null;
}
