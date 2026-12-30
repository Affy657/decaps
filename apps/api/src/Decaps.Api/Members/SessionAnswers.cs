using Decaps.Api.Errors;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Members;

internal static class SessionAnswers
{
    public static async Task<Results<Ok<SessionResponse>, ProblemHttpResult>> AnswerAsync(
        this HttpContext context,
        OpenSessionResult result,
        CloseSession closeSession,
        CancellationToken cancellationToken)
    {
        switch (result)
        {
            case OpenSessionResult.SignedIn signedIn:
                await context.ReplaceSessionAsync(closeSession, signedIn.Token, signedIn.ExpiresAt, cancellationToken);
                return TypedResults.Ok(new SessionResponse(ProfileNeeded: false));
            case OpenSessionResult.ProfileNeeded needed:
                await context.ReplaceSessionAsync(closeSession, needed.Token, needed.ExpiresAt, cancellationToken);
                return TypedResults.Ok(new SessionResponse(ProfileNeeded: true));
            case OpenSessionResult.WrongCode:
                return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.WrongCode);
            case OpenSessionResult.NotInvited:
                return ApiProblems.Problem(StatusCodes.Status403Forbidden, ErrorCode.NotInvited);
            case OpenSessionResult.Excluded:
                return ApiProblems.Problem(StatusCodes.Status403Forbidden, ErrorCode.AddressExcluded);
            case OpenSessionResult.PasskeyRefused:
                return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.PasskeyRefused);
            case OpenSessionResult.UnknownPasskey:
                return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.UnknownPasskey);
            default:
                return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.ExpiredCode);
        }
    }

    public static Task ClosePreviousAsync(
        this HttpContext context,
        CloseSession closeSession,
        CancellationToken cancellationToken) =>
        context.Request.ReadSessionToken() is { } token
            ? closeSession.ExecuteAsync(token, cancellationToken)
            : Task.CompletedTask;

    private static async Task ReplaceSessionAsync(
        this HttpContext context,
        CloseSession closeSession,
        SessionToken token,
        DateTimeOffset expiresAt,
        CancellationToken cancellationToken)
    {
        await context.ClosePreviousAsync(closeSession, cancellationToken);
        context.KeepSessionToken(token, expiresAt);
    }
}
