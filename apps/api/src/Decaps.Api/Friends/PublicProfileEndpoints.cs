using System.Net.Mime;
using System.Text;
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
        routes.MapGet("/{username}", OpenPageAsync)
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

    private static async Task<Results<ContentHttpResult, ProblemHttpResult>> OpenPageAsync(
        string username,
        HttpRequest request,
        IFriendStore friends,
        IWebPage webPage,
        CancellationToken cancellationToken)
    {
        if (request.PathBase.HasValue)
        {
            return ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);
        }

        var profile = await FindAsync(username, friends, cancellationToken);
        var page = await webPage.ReadAsync(cancellationToken);
        return profile is null
            ? Html(page.Html, StatusCodes.Status404NotFound)
            : Html(ProfilePreview.For(profile, page.Address).WriteInto(page.Html), StatusCodes.Status200OK);
    }

    private static async Task<PublicProfile?> FindAsync(
        string username,
        IFriendStore friends,
        CancellationToken cancellationToken) =>
        Username.TryCreate(username, out var known)
            ? await friends.ReadPublicProfileAsync(known, cancellationToken)
            : null;

    private static ContentHttpResult Html(string page, int status) =>
        TypedResults.Content(page, MediaTypeNames.Text.Html, Encoding.UTF8, status);
}
