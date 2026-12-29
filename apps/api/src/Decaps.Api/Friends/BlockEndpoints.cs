using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Friends;

public static class BlockEndpoints
{
    private const string BlockedMembersPath = "/me/blocked-members";
    private const string BlockedMemberPath = $"{BlockedMembersPath}/{{username}}";

    public static IEndpointRouteBuilder MapBlockEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet(BlockedMembersPath, ReadBlockedAsync)
            .WithName("ReadBlockedMembers")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPut(BlockedMemberPath, BlockAsync)
            .WithName("BlockMember")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapDelete(BlockedMemberPath, UnblockAsync)
            .WithName("UnblockMember")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        return routes;
    }

    private static async Task<Ok<IReadOnlyList<MemberSummaryResponse>>> ReadBlockedAsync(
        ClaimsPrincipal user,
        IFriendStore friends,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(MemberSummaryResponse.From(
            await friends.ReadBlockedAsync(user.GetMemberId(), cancellationToken)));

    private static async Task<Results<NoContent, ProblemHttpResult>> BlockAsync(
        string username,
        ClaimsPrincipal user,
        IBlockStore blocks,
        CancellationToken cancellationToken)
    {
        if (!Username.TryCreate(username, out var blocked))
        {
            return UnknownMember();
        }

        return await blocks.BlockAsync(user.GetMemberId(), blocked, cancellationToken) switch
        {
            BlockResult.Blocked => TypedResults.NoContent(),
            BlockResult.Yourself =>
                ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.CannotBlockYourself),
            _ => UnknownMember(),
        };
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> UnblockAsync(
        string username,
        ClaimsPrincipal user,
        IBlockStore blocks,
        CancellationToken cancellationToken) =>
        Username.TryCreate(username, out var blocked)
            && await blocks.UnblockAsync(user.GetMemberId(), blocked, cancellationToken)
            ? TypedResults.NoContent()
            : UnknownMember();

    private static ProblemHttpResult UnknownMember() =>
        ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownMember);
}
