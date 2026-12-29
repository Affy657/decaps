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
        routes.MapGet("/codes/{gtin}", LookUpAsync)
            .WithName("LookUpCode")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPost("/me/scans", RecordScanAsync)
            .WithName("RecordScan")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/me/collection", ReadCollectionAsync)
            .WithName("ReadCollection")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static async Task<Results<Ok<ScanResponse>, ProblemHttpResult>> LookUpAsync(
        string gtin,
        ClaimsPrincipal user,
        LookUpCode lookUpCode,
        CancellationToken cancellationToken) =>
        Gtin.TryCreate(gtin, out var code)
            ? TypedResults.Ok(ScanResponse.From(await lookUpCode.ExecuteAsync(user.GetMemberId(), code, cancellationToken)))
            : ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidGtin);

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

        Opinion? opinion = null;
        if (body.Opinion?.TryRead(out opinion) == false)
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);
        }

        var request = new ScanRequest(user.GetMemberId(), new ScanId(body.ScanId), code, body.Format, opinion);
        return TypedResults.Ok(ScanResponse.From(await recordScan.ExecuteAsync(request, cancellationToken)));
    }

    private static async Task<Ok<CollectionResponse>> ReadCollectionAsync(
        ClaimsPrincipal user,
        ReadOwnedBeers readOwnedBeers,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(CollectionResponse.From(await readOwnedBeers.ExecuteAsync(user.GetMemberId(), cancellationToken)));
}
