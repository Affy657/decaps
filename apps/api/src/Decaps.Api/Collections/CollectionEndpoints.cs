using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Collections;

public static class CollectionEndpoints
{
    public static IEndpointRouteBuilder MapCollectionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/me/scans", RecordScanAsync)
            .WithName("RecordScan")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/collection", ReadCollectionAsync)
            .WithName("ReadCollection")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static async Task<Results<Ok<ScanResponse>, ProblemHttpResult>> RecordScanAsync(
        ScanBody body,
        ClaimsPrincipal user,
        RecordScan recordScan,
        CancellationToken cancellationToken)
    {
        if (!Gtin.TryCreate(body.Gtin, out var code))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidGtin);
        }

        if (body.ScanId == Guid.Empty)
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);
        }

        var request = new ScanRequest(user.GetMemberId(), new ScanId(body.ScanId), code, body.Format);
        return TypedResults.Ok(ScanResponse.From(await recordScan.ExecuteAsync(request, cancellationToken)));
    }

    private static async Task<Ok<CollectionResponse>> ReadCollectionAsync(
        ClaimsPrincipal user,
        ReadOwnedBeers readOwnedBeers,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(CollectionResponse.From(await readOwnedBeers.ExecuteAsync(user.GetMemberId(), cancellationToken)));
}
