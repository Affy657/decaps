using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Beers;

public static class CatalogAdminEndpoints
{
    public static IEndpointRouteBuilder MapCatalogAdminEndpoints(this IEndpointRouteBuilder routes)
    {
        var admin = routes.MapAdminGroup();
        admin.MapPut("/beers/{beer}", CorrectBeerAsync).WithName("CorrectBeer").ProducesChangeProblems();
        admin.MapDelete("/beers/{beer}", DeleteBeerAsync).WithName("DeleteBeer").ProducesChangeProblems();
        admin.MapPost("/beers/merge", MergeBeersAsync).WithName("MergeBeers").ProducesChangeProblems();
        admin.MapPut("/codes/{gtin}", CorrectCodeAsync).WithName("CorrectCode").ProducesChangeProblems();
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> CorrectBeerAsync(
        Guid beer,
        BeerBody body,
        ICatalogEditor catalog,
        CancellationToken cancellationToken) =>
        body.ToBeer(new BeerId(beer)) is { } corrected
            ? ApiAnswers.DoneOrNotFound(await catalog.CorrectAsync(corrected, cancellationToken))
            : ApiAnswers.BadRequest();

    private static async Task<Results<NoContent, ProblemHttpResult>> DeleteBeerAsync(
        Guid beer,
        ICatalogEditor catalog,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await catalog.DeleteAsync(new BeerId(beer), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> MergeBeersAsync(
        MergeBody body,
        ICatalogEditor catalog,
        CancellationToken cancellationToken) =>
        body.Kept == body.Duplicate
            ? ApiAnswers.BadRequest()
            : ApiAnswers.DoneOrNotFound(
                await catalog.MergeAsync(new BeerId(body.Kept), new BeerId(body.Duplicate), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> CorrectCodeAsync(
        string gtin,
        CodeBody body,
        ICatalogEditor catalog,
        CancellationToken cancellationToken) =>
        Gtin.TryCreate(gtin, out var code) && body.ToCode(code) is { } corrected
            ? ApiAnswers.DoneOrNotFound(await catalog.CorrectAsync(corrected, cancellationToken))
            : ApiAnswers.BadRequest();
}
