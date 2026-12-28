using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Members;

public static class SecondCheckEndpoints
{
    private const string KeyPath = "/second-check/key";

    public static IEndpointRouteBuilder MapSecondCheckEndpoints(this IEndpointRouteBuilder routes)
    {
        var admin = routes.MapAdminGroupBeforeSecondCheck();
        admin.MapGet("/second-check", ReadAsync)
            .WithName("ReadSecondCheck")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        admin.MapPost(KeyPath, ProposeAsync)
            .WithName("ProposeSecondCheckKey")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status403Forbidden)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        admin.MapPut(KeyPath, ConfirmAsync)
            .WithName("ConfirmSecondCheckKey")
            .ProducesApiProblem(StatusCodes.Status403Forbidden)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests)
            .ProducesChangeProblems();
        admin.MapPost("/second-check/proofs", ProveAsync)
            .WithName("PassSecondCheck")
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests)
            .ProducesChangeProblems();
        return routes;
    }

    private static async Task<Ok<SecondCheckResponse>> ReadAsync(
        ClaimsPrincipal user,
        SecondCheck secondCheck,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(SecondCheckResponse.From(
            await secondCheck.ReadAsync(user.GetMemberId(), cancellationToken),
            user.GetAdminProof()));

    private static async Task<Results<Ok<ProposedKeyResponse>, ProblemHttpResult>> ProposeAsync(
        ClaimsPrincipal user,
        SecondCheck secondCheck,
        CancellationToken cancellationToken) =>
        await secondCheck.ProposeAsync(user.GetMemberId(), user.GetAdminProof(), cancellationToken) is { } key
            ? TypedResults.Ok(ProposedKeyResponse.From(key))
            : AdminProofs.Needed();

    private static async Task<Results<Ok<RecoveryCodesResponse>, ProblemHttpResult>> ConfirmAsync(
        SecondCheckCodeBody body,
        ClaimsPrincipal user,
        HttpRequest request,
        SecondCheck secondCheck,
        CancellationToken cancellationToken)
    {
        var (answer, codes) = await secondCheck.ConfirmAsync(
            user.GetMemberId(),
            request.GetSessionToken(),
            user.GetAdminProof(),
            body.Code,
            cancellationToken);
        return answer == SecondCheckAnswer.Right
            ? TypedResults.Ok(new RecoveryCodesResponse([.. codes.Select(code => code.Value)]))
            : Refuse(answer);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> ProveAsync(
        SecondCheckCodeBody body,
        ClaimsPrincipal user,
        HttpRequest request,
        SecondCheck secondCheck,
        CancellationToken cancellationToken)
    {
        var answer = await secondCheck.ProveAsync(
            user.GetMemberId(),
            request.GetSessionToken(),
            body.Code,
            cancellationToken);
        return answer == SecondCheckAnswer.Right ? TypedResults.NoContent() : Refuse(answer);
    }

    private static ProblemHttpResult Refuse(SecondCheckAnswer answer) =>
        answer switch
        {
            SecondCheckAnswer.ProofNeeded => AdminProofs.Needed(),
            SecondCheckAnswer.TooManyWrongCodes =>
                ApiProblems.Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyWrongCodes),
            _ => ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.WrongCode),
        };
}
