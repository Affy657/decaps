using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Friends;

public static class CheerEndpoints
{
    private const string CheerPath = "/members/{username}/collection/{beer}/cheer";

    public static IEndpointRouteBuilder MapCheerEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPut(CheerPath, RaiseAsync)
            .WithName("RaiseCheer")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapDelete(CheerPath, TakeBackAsync)
            .WithName("TakeCheerBack")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> RaiseAsync(
        string username,
        Guid beer,
        ClaimsPrincipal user,
        RaiseCheer raiseCheer,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(
            Username.TryCreate(username, out var friend)
            && await raiseCheer.ExecuteAsync(user.GetMemberId(), friend, new BeerId(beer), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> TakeBackAsync(
        string username,
        Guid beer,
        ClaimsPrincipal user,
        ICheerStore cheers,
        CancellationToken cancellationToken)
    {
        var member = user.GetMemberId();
        if (!Username.TryCreate(username, out var friend)
            || await cheers.FindNewBeerAsync(member, friend, new BeerId(beer), cancellationToken) is not { } newBeer)
        {
            return ApiAnswers.DoneOrNotFound(isFound: false);
        }

        await cheers.RemoveAsync(member, newBeer, cancellationToken);
        return TypedResults.NoContent();
    }
}
