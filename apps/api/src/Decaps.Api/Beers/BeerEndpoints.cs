using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Beers;

public static class BeerEndpoints
{
    public static IEndpointRouteBuilder MapBeerEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/codes/{gtin}", FindByCodeAsync).WithName("FindBeerByCode");
        return routes;
    }

    private static async Task<Results<Ok<ScannedBeerResponse>, NotFound, ValidationProblem>> FindByCodeAsync(
        string gtin,
        FindBeerByCode findBeerByCode,
        CancellationToken cancellationToken)
    {
        if (!Gtin.TryCreate(gtin, out var parsedGtin))
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                [nameof(gtin)] = ["The code must be a valid 14-digit GTIN."],
            });
        }

        var beer = await findBeerByCode.ExecuteAsync(parsedGtin, cancellationToken);
        return beer is null ? TypedResults.NotFound() : TypedResults.Ok(ScannedBeerResponse.From(beer));
    }
}
