using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.CatalogGaps;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.CatalogGaps;

public static class CatalogGapsEndpoints
{
    public static IEndpointRouteBuilder MapCatalogGapsEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapAdminGroup().MapGet("/catalog-gaps", ReadAsync)
            .WithName("ReadCatalogGaps")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        return routes;
    }

    private static async Task<Ok<CatalogGapsResponse>> ReadAsync(
        ReadCatalogGaps readCatalogGaps,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(CatalogGapsResponse.From(await readCatalogGaps.ExecuteAsync(cancellationToken)));
}
