using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Friends;

public static class MemberEndpoints
{
    public static IEndpointRouteBuilder MapMemberEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/members", SearchAsync)
            .WithName("SearchMembers")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/members/{username}", ReadProfileAsync)
            .WithName("ReadMember")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapGet("/members/{username}/collection", ReadCollectionAsync)
            .WithName("ReadMemberCollection")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapGet("/members/{username}/extras", ReadExtrasAsync)
            .WithName("ReadMemberExtras")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        return routes;
    }

    private static async Task<Ok<IReadOnlyList<MemberSummaryResponse>>> SearchAsync(
        ClaimsPrincipal user,
        IFriendStore friends,
        CancellationToken cancellationToken,
        string? username = null) =>
        TypedResults.Ok(Username.TryCreate(username, out var beginning)
            ? MemberSummaryResponse.From(await friends.SearchAsync(user.GetMemberId(), beginning, cancellationToken))
            : []);

    private static async Task<Results<Ok<MemberProfileResponse>, ProblemHttpResult>> ReadProfileAsync(
        string username,
        ClaimsPrincipal user,
        IFriendStore friends,
        CancellationToken cancellationToken) =>
        Username.TryCreate(username, out var known)
            && await friends.ReadProfileAsync(user.GetMemberId(), known, cancellationToken) is { } profile
            ? TypedResults.Ok(MemberProfileResponse.From(profile))
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownMember);

    private static async Task<Results<Ok<MemberBeerResponse[]>, ProblemHttpResult>> ReadCollectionAsync(
        string username,
        ClaimsPrincipal user,
        ReadMemberBeers readMemberBeers,
        CancellationToken cancellationToken) =>
        Username.TryCreate(username, out var known)
            && await readMemberBeers.ExecuteAsync(user.GetMemberId(), known, cancellationToken) is { } collection
            ? TypedResults.Ok(collection.Select(MemberBeerResponse.From).ToArray())
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownMember);

    private static async Task<Results<Ok<MemberExtraResponse[]>, ProblemHttpResult>> ReadExtrasAsync(
        string username,
        ClaimsPrincipal user,
        IFriendStore friends,
        CancellationToken cancellationToken) =>
        Username.TryCreate(username, out var known)
            && await friends.ReadExtrasAsync(user.GetMemberId(), known, cancellationToken) is { } extras
            ? TypedResults.Ok(extras.Select(MemberExtraResponse.From).ToArray())
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownMember);
}
