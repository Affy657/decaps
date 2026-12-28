using Decaps.Api.Errors;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Members;

public static partial class GoogleEndpoints
{
    private const string ReturnScreen = "/app/sign-in/google";
    private const string Refused = $"{ReturnScreen}?problem=refused";

    public static IEndpointRouteBuilder MapGoogleEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/auth/google", Start)
            .WithName("StartGoogleSignIn")
            .AllowAnonymous()
            .ProducesApiProblem(StatusCodes.Status400BadRequest);
        routes.MapGet("/auth/google/return", ReceiveReturnAsync)
            .WithName("ReceiveGoogleReturn")
            .AllowAnonymous();
        routes.MapPost("/auth/google/sessions", OpenSessionAsync)
            .WithName("OpenGoogleSession")
            .AllowAnonymous()
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status403Forbidden);
        return routes;
    }

    private static Results<RedirectHttpResult, ProblemHttpResult> Start(
        string screen,
        StartGoogleSignIn startGoogleSignIn) =>
        ScreenHash.TryCreate(screen, out var hash)
            ? TypedResults.Redirect(startGoogleSignIn.Execute(hash).AbsoluteUri)
            : ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);

    private static async Task<RedirectHttpResult> ReceiveReturnAsync(
        string? code,
        string? state,
        ReceiveGoogleReturn receiveGoogleReturn,
        ILogger<ReceiveGoogleReturn> logger,
        CancellationToken cancellationToken)
    {
        try
        {
            return TypedResults.Redirect(AddressFor(await receiveGoogleReturn.ExecuteAsync(code, state, cancellationToken)));
        }
        catch (Exception failure) when (!cancellationToken.IsCancellationRequested)
        {
            LogFailure(logger, failure);
            return TypedResults.Redirect(Refused);
        }
    }

    private static string AddressFor(GoogleReturnResult result) => result switch
    {
        GoogleReturnResult.Accepted accepted => $"{ReturnScreen}?code={accepted.Code.Value}",
        GoogleReturnResult.UnmanagedAddress => $"{ReturnScreen}?problem=unmanagedAddress",
        _ => Refused,
    };

    private static async Task<Results<Ok<SessionResponse>, ProblemHttpResult>> OpenSessionAsync(
        GoogleSessionBody body,
        OpenGoogleSession openGoogleSession,
        CloseSession closeSession,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        var result = await openGoogleSession.ExecuteAsync(
            new ReturnCode(body.Code),
            body.ScreenKey,
            body.Invitation,
            context.Request.ReadBrowser(),
            cancellationToken);
        return await context.AnswerAsync(result, closeSession, cancellationToken);
    }

    [LoggerMessage(LogLevel.Error, "A return from Google failed.")]
    private static partial void LogFailure(ILogger logger, Exception failure);
}
