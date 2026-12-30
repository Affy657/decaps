using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Members;

public static class PasskeyEndpoints
{
    public static IEndpointRouteBuilder MapPasskeyEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/me/passkeys", ReadAsync)
            .WithName("ReadPasskeys")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPost("/me/passkeys/challenges", StartAsync)
            .WithName("StartPasskeyCreation")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status409Conflict);
        routes.MapPost("/me/passkeys", CreateAsync)
            .WithName("CreatePasskey")
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status409Conflict);
        routes.MapDelete("/me/passkeys/{passkey}", RemoveAsync)
            .WithName("RemovePasskey")
            .ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<IReadOnlyList<PasskeyResponse>>> ReadAsync(
        ClaimsPrincipal user,
        IPasskeyStore passkeys,
        CancellationToken cancellationToken)
    {
        var own = await passkeys.ReadOwnAsync(user.GetMemberId(), cancellationToken);
        return TypedResults.Ok<IReadOnlyList<PasskeyResponse>>([.. own.Select(PasskeyResponse.From)]);
    }

    private static async Task<Results<Ok<NewPasskeyResponse>, ProblemHttpResult>> StartAsync(
        ClaimsPrincipal user,
        CreatePasskey createPasskey,
        CancellationToken cancellationToken) =>
        await createPasskey.StartAsync(user.GetMemberId(), cancellationToken) is { } request
            ? TypedResults.Ok(NewPasskeyResponse.From(request))
            : TooMany();

    private static async Task<Results<NoContent, ProblemHttpResult>> CreateAsync(
        PasskeyBody body,
        ClaimsPrincipal user,
        CreatePasskey createPasskey,
        HttpRequest request,
        CancellationToken cancellationToken)
    {
        if (!CredentialId.TryCreate(body.Credential, out var credential))
        {
            return Refused();
        }

        var created = new CreatedPasskey(credential, body.ClientData, body.Attestation);
        return await createPasskey.FinishAsync(user.GetMemberId(), created, request.ReadDevice(), cancellationToken) switch
        {
            PasskeyCreation.Created => TypedResults.NoContent(),
            PasskeyCreation.TooMany => TooMany(),
            _ => Refused(),
        };
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> RemoveAsync(
        Guid passkey,
        ClaimsPrincipal user,
        IPasskeyStore passkeys,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(
            await passkeys.RemoveAsync(user.GetMemberId(), new PasskeyId(passkey), cancellationToken));

    private static ProblemHttpResult Refused() =>
        ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.PasskeyRefused);

    private static ProblemHttpResult TooMany() =>
        ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.TooManyPasskeys);
}
