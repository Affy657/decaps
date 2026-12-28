using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Strikes;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Strikes;

public static class StrikeEndpoints
{
    private const string StrikePath = "/members/{username}/strikes/{strike}";

    public static IEndpointRouteBuilder MapStrikeEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/me/strikes", ReadOwnAsync)
            .WithName("ReadOwnStrikes")
            .OpenToSuspended()
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPut("/me/strikes/{strike}/acknowledgement", AcknowledgeAsync)
            .WithName("AcknowledgeStrike")
            .ProducesChangeProblems();
        var admin = routes.MapAdminGroup();
        admin.MapPut(StrikePath, GiveAsync).WithName("GiveStrike").RequireRecentProof().ProducesChangeProblems();
        admin.MapDelete(StrikePath, TakeBackAsync).WithName("TakeBackStrike").RequireRecentProof().ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<IReadOnlyList<OwnStrikeResponse>>> ReadOwnAsync(
        ClaimsPrincipal user,
        IStrikeStore strikes,
        TimeProvider time,
        CancellationToken cancellationToken)
    {
        var standing = new Standing(await strikes.ReadAsync(user.GetMemberId(), cancellationToken));
        return TypedResults.Ok<IReadOnlyList<OwnStrikeResponse>>(
            [.. standing.CountedAt(time.GetUtcNow()).Select((strike, index) =>
                OwnStrikeResponse.From(strike, standing, index + 1))]);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> AcknowledgeAsync(
        Guid strike,
        ClaimsPrincipal user,
        IStrikeStore strikes,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(
            await strikes.AcknowledgeAsync(user.GetMemberId(), new StrikeId(strike), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> GiveAsync(
        string username,
        Guid strike,
        StrikeBody body,
        GiveStrike giveStrike,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(
            Username.TryCreate(username, out var member)
            && await giveStrike.ExecuteAsync(member, new StrikeId(strike), new Offence(body.Reason, IsSerious: body.IsSerious), cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> TakeBackAsync(
        string username,
        Guid strike,
        IStrikeStore strikes,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(
            Username.TryCreate(username, out var name)
            && await strikes.FindMemberAsync(name, cancellationToken) is { } member
            && await strikes.TakeBackAsync(member.Id, new StrikeId(strike), cancellationToken));
}
