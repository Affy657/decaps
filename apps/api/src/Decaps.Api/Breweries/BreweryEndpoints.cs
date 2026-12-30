using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Application.Breweries;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Breweries;

public static class BreweryEndpoints
{
    public static IEndpointRouteBuilder MapBreweryEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/breweries", ReadBrewingAsync)
            .WithName("ReadBrewingBreweries")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapGet("/breweries/{brewery}", ReadAsync)
            .WithName("ReadBrewery")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapGet("/breweries/{brewery}/logos/{logo}", ReadLogoAsync)
            .WithName("ReadBreweryLogo")
            .ProducesPhoto()
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        var admin = routes.MapAdminGroup();
        admin.MapGet("/breweries", ReadAllAsync)
            .WithName("ReadBreweries")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        admin.MapPut("/breweries/{brewery}", SaveAsync)
            .WithName("SaveBrewery")
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesChangeProblems();
        admin.MapDelete("/breweries/{brewery}/logo", RemoveLogoAsync)
            .WithName("RemoveBreweryLogo")
            .ProducesChangeProblems();
        admin.MapPut("/beers/{beer}/info", InformAsync).WithName("InformBeer").ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<MappedBreweryResponse[]>> ReadBrewingAsync(
        ClaimsPrincipal user,
        IBreweries breweries,
        CancellationToken cancellationToken)
    {
        var brewing = await breweries.ReadBrewingAsync(user.GetMemberId(), cancellationToken);
        return TypedResults.Ok(brewing.Select(MappedBreweryResponse.From).ToArray());
    }

    private static async Task<Results<Ok<BreweryPageResponse>, ProblemHttpResult>> ReadAsync(
        Guid brewery,
        ClaimsPrincipal user,
        IBreweries breweries,
        CancellationToken cancellationToken) =>
        await breweries.ReadAsync(user.GetMemberId(), new BreweryId(brewery), cancellationToken) is { } page
            ? TypedResults.Ok(BreweryPageResponse.From(page))
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadLogoAsync(
        Guid brewery,
        string logo,
        BreweryLogos logos,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.ShowToMembers(await logos.ReadAsync(new BreweryId(brewery), logo, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RemoveLogoAsync(
        Guid brewery,
        BreweryLogos logos,
        CancellationToken cancellationToken) =>
        ApiAnswers.AnswerOf(await logos.RemoveAsync(new BreweryId(brewery), cancellationToken));

    private static async Task<Ok<BreweryEntryResponse[]>> ReadAllAsync(
        IBreweries breweries,
        CancellationToken cancellationToken)
    {
        var known = await breweries.ReadAllByNameAsync(cancellationToken);
        return TypedResults.Ok(known.Select(BreweryEntryResponse.From).ToArray());
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> SaveAsync(
        Guid brewery,
        BreweryBody body,
        IBreweries breweries,
        CancellationToken cancellationToken)
    {
        if (body.ToBrewery(new BreweryId(brewery)) is not { } described)
        {
            return ApiAnswers.BadRequest();
        }

        return await breweries.SaveAsync(described, cancellationToken) == BreweryChange.Done
            ? TypedResults.NoContent()
            : ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.BreweryNameTaken);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> InformAsync(
        Guid beer,
        BeerInfoBody body,
        IBreweries breweries,
        CancellationToken cancellationToken) =>
        body.ToInfo(new BeerId(beer)) is { } info
            ? ApiAnswers.AnswerOf(await breweries.InformAsync(info, cancellationToken))
            : ApiAnswers.BadRequest();
}
