using Decaps.Api.Errors;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Members;

public static class PasskeySignInEndpoints
{
    public static IEndpointRouteBuilder MapPasskeySignInEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/auth/passkeys/challenges", Start)
            .WithName("StartPasskeySignIn")
            .AllowAnonymous();
        routes.MapPost("/auth/passkeys/sessions", OpenSessionAsync)
            .WithName("OpenPasskeySession")
            .AllowAnonymous()
            .ProducesApiProblem(StatusCodes.Status400BadRequest);
        return routes;
    }

    private static Ok<PasskeyChallengeResponse> Start(StartPasskeySignIn startPasskeySignIn) =>
        TypedResults.Ok(new PasskeyChallengeResponse(startPasskeySignIn.Execute()));

    private static async Task<Results<Ok<SessionResponse>, ProblemHttpResult>> OpenSessionAsync(
        PasskeySessionBody body,
        OpenPasskeySession openPasskeySession,
        CloseSession closeSession,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        if (!CredentialId.TryCreate(body.Credential, out var credential))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.PasskeyRefused);
        }

        var proof = new PasskeyProof(
            credential,
            body.ClientData,
            body.AuthenticatorData,
            body.Signature,
            body.MemberHandle);
        var result = await openPasskeySession.ExecuteAsync(proof, context.Request.ReadBrowser(), cancellationToken);
        return await context.AnswerAsync(result, closeSession, cancellationToken);
    }
}
