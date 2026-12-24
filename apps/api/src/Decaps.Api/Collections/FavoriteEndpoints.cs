using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Collections;

public static class FavoriteEndpoints
{
    public static IEndpointRouteBuilder MapFavoriteEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPut("/me/favorites", ReplaceAsync)
            .WithName("ReplaceFavorites")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> ReplaceAsync(
        FavoritesBody body,
        ClaimsPrincipal user,
        IFavoriteStore favorites,
        CancellationToken cancellationToken)
    {
        if (!Favorites.TryCreate(body.Beers.Select(beer => new BeerId(beer)), out var chosen))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidFavorites);
        }

        return await favorites.ReplaceIfOwnedAsync(user.GetMemberId(), chosen, cancellationToken)
            ? TypedResults.NoContent()
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownBeer);
    }
}
