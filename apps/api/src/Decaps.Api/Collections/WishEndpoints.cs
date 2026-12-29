using System.Security.Claims;
using Decaps.Api.Beers;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Collections;

public static class WishEndpoints
{
    private const string WishPath = "/me/wishes/{beer}";

    public static IEndpointRouteBuilder MapWishEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/me/wishes", ReadAsync)
            .WithName("ReadWishes")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPut(WishPath, KeepAsync)
            .WithName("KeepWish")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapDelete(WishPath, ForgetAsync)
            .WithName("ForgetWish")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static async Task<Ok<ShownBeerResponse[]>> ReadAsync(
        ClaimsPrincipal user,
        IWishStore wishes,
        CancellationToken cancellationToken)
    {
        var wished = await wishes.ReadAsync(user.GetMemberId(), cancellationToken);
        return TypedResults.Ok(wished.Select(ShownBeerResponse.From).ToArray());
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> KeepAsync(
        Guid beer,
        ClaimsPrincipal user,
        IWishStore wishes,
        TimeProvider time,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await wishes.KeepAsync(
            Wish.For(user.GetMemberId(), new BeerId(beer), time.GetUtcNow()),
            cancellationToken));

    private static async Task<NoContent> ForgetAsync(
        Guid beer,
        ClaimsPrincipal user,
        IWishStore wishes,
        CancellationToken cancellationToken)
    {
        await wishes.ForgetAsync(user.GetMemberId(), new BeerId(beer), cancellationToken);
        return TypedResults.NoContent();
    }
}
