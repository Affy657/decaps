using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Beers;

public static class BeerEndpoints
{
    public static IEndpointRouteBuilder MapBeerEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/beers", SearchAsync)
            .WithName("SearchBeers")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static async Task<Ok<IEnumerable<BeerSuggestionResponse>>> SearchAsync(
        string? search,
        bool? alcoholFree,
        string? code,
        bool? wholeBrand,
        ClaimsPrincipal user,
        SearchBeers searchBeers,
        CancellationToken cancellationToken) =>
        TypedResults.Ok((await searchBeers.ExecuteAsync(
                user.GetMemberId(),
                search,
                alcoholFree,
                Gtin.TryCreate(code, out var scanned) ? scanned : null,
                wholeBrand ?? false,
                cancellationToken))
            .Select(BeerSuggestionResponse.From));
}
