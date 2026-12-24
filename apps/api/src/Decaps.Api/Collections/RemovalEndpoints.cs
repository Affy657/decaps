using System.Security.Claims;
using Decaps.Api.Members;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Collections;

public static class RemovalEndpoints
{
    private const string BeerPath = "/me/collection/{beer}";
    private const string FormatPath = "/me/collection/{beer}/formats/{format}";

    public static IEndpointRouteBuilder MapRemovalEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapDelete(BeerPath, RemoveBeerAsync).WithName("RemoveBeer").ProducesChangeProblems();
        routes.MapPost(BeerPath + "/restore", RestoreBeerAsync).WithName("RestoreBeer").ProducesChangeProblems();
        routes.MapDelete(FormatPath, RemoveFormatAsync).WithName("RemoveFormat").ProducesChangeProblems();
        routes.MapPost(FormatPath + "/restore", RestoreFormatAsync).WithName("RestoreFormat").ProducesChangeProblems();
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> RemoveBeerAsync(
        Guid beer,
        ClaimsPrincipal user,
        RemoveCollected removeCollected,
        CancellationToken cancellationToken) =>
        CollectionAnswers.DoneOrNotFound(
            await removeCollected.RemoveBeerAsync(user.GetMemberId(), new BeerId(beer), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RestoreBeerAsync(
        Guid beer,
        ClaimsPrincipal user,
        RemoveCollected removeCollected,
        CancellationToken cancellationToken) =>
        CollectionAnswers.DoneOrNotFound(
            await removeCollected.RestoreBeerAsync(user.GetMemberId(), new BeerId(beer), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RemoveFormatAsync(
        Guid beer,
        string format,
        ClaimsPrincipal user,
        RemoveCollected removeCollected,
        CancellationToken cancellationToken) =>
        CollectionAnswers.DoneOrNotFound(
            EnumNames.TryRead<BeerFormat>(format, out var owned)
            && await removeCollected.RemoveFormatAsync(user.GetMemberId(), new BeerId(beer), owned, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RestoreFormatAsync(
        Guid beer,
        string format,
        ClaimsPrincipal user,
        RemoveCollected removeCollected,
        CancellationToken cancellationToken) =>
        CollectionAnswers.DoneOrNotFound(
            EnumNames.TryRead<BeerFormat>(format, out var owned)
            && await removeCollected.RestoreFormatAsync(user.GetMemberId(), new BeerId(beer), owned, cancellationToken));
}
