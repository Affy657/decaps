using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Additions;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Additions;

public static class ContributorEndpoints
{
    private const string BlockPath = "/members/{username}/addition-block";
    private const int LatestLimit = 50;

    public static IEndpointRouteBuilder MapContributorEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/me/additions", ReadOwnAsync)
            .WithName("ReadOwnAdditions")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        var admin = routes.MapAdminGroup();
        admin.MapGet("/members/{username}/additions", ReadAsync)
            .WithName("ReadMemberAdditions")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        admin.MapPut(BlockPath, BlockAsync).WithName("BlockAdditions").RequireRecentProof().ProducesChangeProblems();
        admin.MapDelete(BlockPath, UnblockAsync).WithName("UnblockAdditions").RequireRecentProof().ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<IReadOnlyList<OwnAdditionResponse>>> ReadOwnAsync(
        ClaimsPrincipal user,
        IContributors contributors,
        CancellationToken cancellationToken)
    {
        var additions = await contributors.ReadAllAsync(user.GetMemberId(), cancellationToken);
        return TypedResults.Ok<IReadOnlyList<OwnAdditionResponse>>([.. additions.Select(OwnAdditionResponse.From)]);
    }

    private static async Task<Results<Ok<MemberAdditionsResponse>, ProblemHttpResult>> ReadAsync(
        string username,
        IContributors contributors,
        TimeProvider time,
        CancellationToken cancellationToken) =>
        Username.TryCreate(username, out var member)
        && await contributors.FindAdditionsAsync(member, LatestLimit, cancellationToken) is { } additions
            ? TypedResults.Ok(MemberAdditionsResponse.From(additions, time.GetUtcNow()))
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);

    private static async Task<Results<NoContent, ProblemHttpResult>> BlockAsync(
        string username,
        IContributors contributors,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(
            Username.TryCreate(username, out var member) && await contributors.BlockAsync(member, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> UnblockAsync(
        string username,
        IContributors contributors,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(
            Username.TryCreate(username, out var member) && await contributors.UnblockAsync(member, cancellationToken));
}
