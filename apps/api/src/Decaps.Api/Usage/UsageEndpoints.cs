using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Usage;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Usage;

public static class UsageEndpoints
{
    public static IEndpointRouteBuilder MapUsageEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapAdminGroup().MapGet("/usage", ReadAsync)
            .WithName("ReadUsage")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        return routes;
    }

    private static async Task<Ok<UsageResponse>> ReadAsync(ReadUsage readUsage, CancellationToken cancellationToken) =>
        TypedResults.Ok(UsageResponse.From(await readUsage.ExecuteAsync(cancellationToken)));
}
