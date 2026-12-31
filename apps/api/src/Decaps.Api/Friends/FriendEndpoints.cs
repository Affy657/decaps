using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Friends;

public static class FriendEndpoints
{
    private const string FollowingPath = "/me/following/{username}";

    public static IEndpointRouteBuilder MapFriendEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPut(FollowingPath, FollowAsync)
            .WithName("FollowMember")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapDelete(FollowingPath, UnfollowAsync)
            .WithName("UnfollowMember")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapGet("/me/following", ReadFollowingAsync)
            .WithName("ReadFollowing")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/followers", ReadFollowersAsync)
            .WithName("ReadFollowers")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/leaderboard", ReadLeaderboardAsync)
            .WithName("ReadLeaderboard")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/leaderboard/world", ReadWorldLeaderboardAsync)
            .WithName("ReadWorldLeaderboard")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/leaderboard/world/ranks", ReadWorldRanksAsync)
            .WithName("ReadWorldRanks")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/feed", ReadFeedAsync)
            .WithName("ReadFeed")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/beers/{beer}", ReadBeerAsync)
            .WithName("ReadBeer")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> FollowAsync(
        string username,
        ClaimsPrincipal user,
        FollowMember followMember,
        CancellationToken cancellationToken)
    {
        if (!Username.TryCreate(username, out var followed))
        {
            return UnknownMember();
        }

        return await followMember.ExecuteAsync(user.GetMemberId(), followed, cancellationToken) switch
        {
            FollowResult.Followed => TypedResults.NoContent(),
            FollowResult.Yourself =>
                ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.CannotFollowYourself),
            _ => UnknownMember(),
        };
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> UnfollowAsync(
        string username,
        ClaimsPrincipal user,
        IFollowStore follows,
        CancellationToken cancellationToken)
    {
        var member = user.GetMemberId();
        if (!Username.TryCreate(username, out var known)
            || await follows.FindAsync(member, known, cancellationToken) is not { } followed)
        {
            return UnknownMember();
        }

        await follows.RemoveAsync(member, followed, cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<Ok<IReadOnlyList<MemberSummaryResponse>>> ReadFollowingAsync(
        ClaimsPrincipal user,
        IFollowStore follows,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(MemberSummaryResponse.From(
            await follows.ReadFollowingAsync(user.GetMemberId(), cancellationToken)));

    private static async Task<Ok<IReadOnlyList<MemberSummaryResponse>>> ReadFollowersAsync(
        ClaimsPrincipal user,
        IFollowStore follows,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(MemberSummaryResponse.From(
            await follows.ReadFollowersAsync(user.GetMemberId(), cancellationToken)));

    private static async Task<Ok<PileResponse[]>> ReadLeaderboardAsync(
        ClaimsPrincipal user,
        ReadLeaderboard readLeaderboard,
        CancellationToken cancellationToken)
    {
        var piles = await readLeaderboard.ExecuteAsync(user.GetMemberId(), cancellationToken);
        return TypedResults.Ok(piles.Select(PileResponse.From).ToArray());
    }

    private static async Task<Results<Ok<WorldPlaceResponse[]>, ProblemHttpResult>> ReadWorldLeaderboardAsync(
        string? by,
        ClaimsPrincipal user,
        ReadWorldLeaderboard readWorldLeaderboard,
        CancellationToken cancellationToken)
    {
        var statistic = LeaderboardStatistic.Beers;
        if (by is not null && !EnumNames.TryRead(by, out statistic))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);
        }

        var places = await readWorldLeaderboard.ExecuteAsync(user.GetMemberId(), statistic, cancellationToken);
        return TypedResults.Ok(places.Select(WorldPlaceResponse.From).ToArray());
    }

    private static async Task<Ok<WorldRanksResponse>> ReadWorldRanksAsync(
        ClaimsPrincipal user,
        IWorldLeaderboard world,
        CancellationToken cancellationToken)
    {
        var member = user.GetMemberId();
        return TypedResults.Ok(WorldRanksResponse.Of(member, await world.ReadRankingAsync(member, cancellationToken)));
    }

    private static async Task<Ok<FriendBeerResponse[]>> ReadFeedAsync(
        ClaimsPrincipal user,
        IFriendBeers friendBeers,
        CancellationToken cancellationToken)
    {
        var beers = await friendBeers.ReadLatestBeersAsync(user.GetMemberId(), cancellationToken);
        return TypedResults.Ok(beers.Select(FriendBeerResponse.From).ToArray());
    }

    private static async Task<Results<Ok<BeerResponse>, ProblemHttpResult>> ReadBeerAsync(
        Guid beer,
        ClaimsPrincipal user,
        IFriendBeers friendBeers,
        ISentBeerStore sentBeers,
        CancellationToken cancellationToken) =>
        await friendBeers.ReadBeerAsync(user.GetMemberId(), new BeerId(beer), cancellationToken) is { } known
            ? TypedResults.Ok(BeerResponse.From(
                known,
                await sentBeers.ReadSendersAsync(user.GetMemberId(), known.Beer.Id, cancellationToken)))
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);

    private static ProblemHttpResult UnknownMember() =>
        ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownMember);
}
