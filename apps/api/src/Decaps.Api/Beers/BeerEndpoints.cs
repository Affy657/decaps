using Decaps.Api.Errors;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Beers;

public static class BeerEndpoints
{
    public static IEndpointRouteBuilder MapBeerEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/codes/{gtin}", FindByCodeAsync)
            .WithName("FindBeerByCode")
            .AllowAnonymous()
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapGet("/beers", SearchAsync)
            .WithName("SearchBeers")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static async Task<Results<Ok<ScannedBeerResponse>, ProblemHttpResult>> FindByCodeAsync(
        string gtin,
        FindBeerByCode findBeerByCode,
        CancellationToken cancellationToken)
    {
        if (!Gtin.TryCreate(gtin, out var parsedGtin))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidGtin);
        }

        var beer = await findBeerByCode.ExecuteAsync(parsedGtin, cancellationToken);
        return beer is null
            ? ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownGtin)
            : TypedResults.Ok(ScannedBeerResponse.From(beer));
    }

    private static async Task<Ok<IEnumerable<BeerSuggestionResponse>>> SearchAsync(
        string? search,
        SearchBeers searchBeers,
        CancellationToken cancellationToken) =>
        TypedResults.Ok((await searchBeers.ExecuteAsync(search, cancellationToken)).Select(BeerSuggestionResponse.From));
}
