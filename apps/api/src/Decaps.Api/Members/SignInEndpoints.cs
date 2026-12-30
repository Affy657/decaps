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
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status403Forbidden);
        routes.MapDelete("/auth/sessions", CloseSessionAsync)
            .WithName("CloseSession")
            .AllowAnonymous();
        return routes;
    }

    private static async Task<Results<Accepted<LoginCodeResponse>, ProblemHttpResult>> SendCodeAsync(
        LoginCodeBody body,
        SendLoginCode sendLoginCode,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        if (!EmailAddress.TryCreate(body.Email, out var email))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.InvalidEmail);
        }

        if (!TryReadScreen(body.Screen, out var screen))
        {
            return ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);
        }

        var request = new LoginCodeRequest(
            email,
            body.Language,
            body.Invitation,
            screen,
            context.Request.ReadVisitorAddress());
        switch (await sendLoginCode.ExecuteAsync(request, cancellationToken))
        {
            case SendLoginCodeResult.Sent sent:
                return TypedResults.Accepted((string?)null, new LoginCodeResponse(sent.MembersOnly));
            case SendLoginCodeResult.TooMany tooMany:
                context.Response.Headers.RetryAfter =
                    Math.Ceiling(tooMany.Wait.TotalSeconds).ToString(CultureInfo.InvariantCulture);
                return ApiProblems.Problem(
                    StatusCodes.Status429TooManyRequests,
                    LoginCodeLimits.IsLong(tooMany.Wait) ? ErrorCode.NoMoreCodesForNow : ErrorCode.TooManyCodes);
            default:
                return ApiProblems.Problem(StatusCodes.Status503ServiceUnavailable, ErrorCode.EmailNotSent);
        }
    }

    private static bool TryReadScreen(string? text, out ScreenHash? screen)
    {
        screen = ScreenHash.TryCreate(text, out var hash) ? hash : null;
        return text is null || screen is not null;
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

        var result = await openSession.ExecuteAsync(
            email,
            digits,
            body.ScreenKey,
            context.Request.ReadBrowser(),
            cancellationToken);
        return await context.AnswerAsync(result, closeSession, cancellationToken);
    }

    private static async Task<NoContent> CloseSessionAsync(
        CloseSession closeSession,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        await context.ClosePreviousAsync(closeSession, cancellationToken);
        context.ForgetSessionToken();
        return TypedResults.NoContent();
    }
}
