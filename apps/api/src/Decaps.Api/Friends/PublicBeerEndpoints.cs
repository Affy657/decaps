using Decaps.Api.Errors;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Friends;

public static class PublicBeerEndpoints
{
    public static IEndpointRouteBuilder MapPublicBeerEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/beers/{beer}/public", ReadAsync)
            .WithName("ReadPublicBeer")
            .AllowAnonymous()
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapGet($"/beers/{{beer:{OutsideTheApi.Name}}}", OpenPageAsync)
            .ExcludeFromDescription()
            .AllowAnonymous();
        return routes;
    }

    private static async Task<Results<Ok<PublicBeerResponse>, ProblemHttpResult>> ReadAsync(
        Guid beer,
        IFriendBeers friendBeers,
        CancellationToken cancellationToken) =>
        await friendBeers.ReadPublicBeerAsync(new BeerId(beer), cancellationToken) is { } shown
            ? TypedResults.Ok(PublicBeerResponse.From(shown))
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);

    private static async Task<ContentHttpResult> OpenPageAsync(
        string beer,
        IFriendBeers friendBeers,
        IWebPage webPage,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        var shown = Guid.TryParse(beer, out var known)
            ? await friendBeers.ReadPublicBeerAsync(new BeerId(known), cancellationToken)
            : null;
        return await LinkPage.OpenAsync(
            webPage,
            context,
            app => shown is null ? null : BeerPreview.For(shown, app),
            cancellationToken);
    }
}
