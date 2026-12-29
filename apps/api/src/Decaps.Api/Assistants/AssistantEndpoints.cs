using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application;
using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Assistants;

public static class AssistantEndpoints
{
    private const string Path = "/assistant";
    private const int ShownRepairs = 50;

    public static IEndpointRouteBuilder MapAssistantEndpoints(this IEndpointRouteBuilder routes)
    {
        var admin = routes.MapAdminGroup();
        admin.MapGet(Path, ReadAsync)
            .WithName("ReadAssistant")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        admin.MapDelete(Path, CloseAsync)
            .WithName("CloseAssistant")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        admin.MapPost($"{Path}/authorizations", ApproveAsync)
            .RequireRecentProof()
            .WithName("ApproveAssistant")
            .ProducesChangeProblems();
        admin.MapDelete($"{Path}/facts/{{fact}}", UndoAsync)
            .WithName("UndoFact")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound)
            .ProducesApiProblem(StatusCodes.Status409Conflict);
        return routes;
    }

    private static async Task<Ok<AssistantResponse>> ReadAsync(
        ClaimsPrincipal user,
        IAssistantAccesses accesses,
        IFilledEntries entries,
        ICatalogRepairs repairs,
        AssistantAddresses addresses,
        TimeProvider time,
        CancellationToken cancellationToken,
        int pages = 1)
    {
        var access = await accesses.FindAsync(user.GetMemberId(), cancellationToken);
        var facts = await entries.ReadLatestAsync(..ListPage.Of(pages).End, cancellationToken);
        var done = await repairs.ReadLatestAsync(ShownRepairs, cancellationToken);
        return TypedResults.Ok(new AssistantResponse(
            addresses.Resource,
            AssistantAccessResponse.From(access, time.GetUtcNow()),
            done.Count,
            [.. done.Latest.Select(CatalogRepairResponse.From)],
            facts.Count,
            [.. facts.Latest.Select(CatalogFactResponse.From)]));
    }

    private static async Task<NoContent> CloseAsync(
        ClaimsPrincipal user,
        IAssistantAccesses accesses,
        CancellationToken cancellationToken)
    {
        await accesses.ForgetAsync(user.GetMemberId(), cancellationToken);
        return TypedResults.NoContent();
    }

    private static async Task<Results<Ok<AuthorizationResponse>, ProblemHttpResult>> ApproveAsync(
        AuthorizationBody body,
        ClaimsPrincipal user,
        ApproveAssistant approve,
        CancellationToken cancellationToken) =>
        await approve.ExecuteAsync(user.GetMemberId(), body.ToRequest(), cancellationToken) is { } address
            ? TypedResults.Ok(new AuthorizationResponse(address))
            : ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.NotFromClaude);

    private static async Task<Results<NoContent, ProblemHttpResult>> UndoAsync(
        Guid fact,
        UndoFact undoFact,
        CancellationToken cancellationToken) =>
        await undoFact.ExecuteAsync(new FactId(fact), cancellationToken) switch
        {
            UndoAnswer.Undone => TypedResults.NoContent(),
            UndoAnswer.ChangedSince =>
                ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.FactChangedSince),
            UndoAnswer.BreweryInUse => ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.BreweryInUse),
            UndoAnswer.BeerInUse => ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.BeerInUse),
            _ => ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected),
        };
}
