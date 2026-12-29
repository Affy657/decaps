using Decaps.Api.Errors;
using Decaps.Application.Series;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Series;

public static class SeriesEndpoints
{
    public static IEndpointRouteBuilder MapSeriesEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/series", ReadAsync)
            .WithName("ReadSeries")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static async Task<Ok<SeriesResponse[]>> ReadAsync(ISeriesStore series, CancellationToken cancellationToken)
    {
        var shown = await series.ReadCheckedAsync(cancellationToken);
        return TypedResults.Ok(shown.Select(SeriesResponse.From).ToArray());
    }
}
