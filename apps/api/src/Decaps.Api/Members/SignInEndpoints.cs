using System.Globalization;
using Decaps.Api.Errors;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Members;

public static class SignInEndpoints
{
    public static IEndpointRouteBuilder MapSignInEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/auth/codes", SendCodeAsync)
            .WithName("SendLoginCode")
            .AllowAnonymous()
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests)
            .ProducesApiProblem(StatusCodes.Status503ServiceUnavailable);
        routes.MapPost("/auth/sessions", OpenSessionAsync)
            .WithName("OpenSession")
            .AllowAnonymous()
            .ProducesApiProblem(StatusCodes.Status400BadRequest);
        routes.MapDelete("/auth/sessions", CloseSessionAsync)
            .WithName("CloseSession")
            .AllowAnonymous();
        return routes;
    }

    private static async Task<Results<Accepted, ProblemHttpResult>> SendCodeAsync(
        LoginCodeBody body,
        SendLoginCode sendLoginCode,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        if (!EmailAddress.TryCreate(body.Email, out var email))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidEmail);
        }

        var request = new LoginCodeRequest(email, body.Language, body.Invitation);
        switch (await sendLoginCode.ExecuteAsync(request, cancellationToken))
        {
            case SendLoginCodeResult.Sent:
                return TypedResults.Accepted((string?)null);
            case SendLoginCodeResult.TooMany tooMany:
                context.Response.Headers.RetryAfter =
                    Math.Ceiling(tooMany.Wait.TotalSeconds).ToString(CultureInfo.InvariantCulture);
                return ApiProblems.Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyCodes);
            default:
                return ApiProblems.Problem(StatusCodes.Status503ServiceUnavailable, ErrorCode.EmailNotSent);
        }
    }

    private static async Task<Results<Ok<SessionResponse>, ProblemHttpResult>> OpenSessionAsync(
        SessionBody body,
        OpenSession openSession,
        CloseSession closeSession,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        if (!EmailAddress.TryCreate(body.Email, out var email))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidEmail);
        }

        if (!LoginDigits.TryCreate(body.Code, out var digits))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.WrongCode);
        }

        switch (await openSession.ExecuteAsync(email, digits, cancellationToken))
        {
            case OpenSessionResult.SignedIn signedIn:
                await ClosePreviousAsync(closeSession, context.Request, cancellationToken);
                context.KeepSessionToken(signedIn.Token, signedIn.ExpiresAt);
                return TypedResults.Ok(new SessionResponse(ProfileNeeded: false));
            case OpenSessionResult.ProfileNeeded needed:
                await ClosePreviousAsync(closeSession, context.Request, cancellationToken);
                context.KeepSessionToken(needed.Token, needed.ExpiresAt);
                return TypedResults.Ok(new SessionResponse(ProfileNeeded: true));
            case OpenSessionResult.WrongCode:
                return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.WrongCode);
            default:
                return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.ExpiredCode);
        }
    }

    private static async Task<NoContent> CloseSessionAsync(
        CloseSession closeSession,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        await ClosePreviousAsync(closeSession, context.Request, cancellationToken);
        context.ForgetSessionToken();
        return TypedResults.NoContent();
    }

    private static Task ClosePreviousAsync(
        CloseSession closeSession,
        HttpRequest request,
        CancellationToken cancellationToken) =>
        request.ReadSessionToken() is { } token ? closeSession.ExecuteAsync(token, cancellationToken) : Task.CompletedTask;
}
