using System.Security.Claims;
using System.Text.Encodings.Web;
using Decaps.Api.Errors;
using Decaps.Application.Members;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;

namespace Decaps.Api.Members;

public sealed class SessionAuthenticationHandler(
    FindSignedInMember findSignedInMember,
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder) : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    public const string SchemeName = "Session";

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (IsOpenToVisitors() || Request.ReadSessionToken() is not { } token)
        {
            return AuthenticateResult.NoResult();
        }

        var member = await findSignedInMember.ExecuteAsync(token, Request.ReadDevice(), Context.RequestAborted);
        if (member is null)
        {
            return AuthenticateResult.Fail("The session is unknown or expired.");
        }

        var principal = new ClaimsPrincipal(SessionAuthentication.IdentityOf(member));
        return AuthenticateResult.Success(new AuthenticationTicket(principal, SchemeName));
    }

    protected override Task HandleForbiddenAsync(AuthenticationProperties properties)
    {
        if (Context.User.IsSuspended())
        {
            return ApiProblems.Problem(StatusCodes.Status403Forbidden, ErrorCode.AccountSuspended).ExecuteAsync(Context);
        }

        Response.StatusCode = StatusCodes.Status404NotFound;
        return Task.CompletedTask;
    }

    private bool IsOpenToVisitors() => Context.GetEndpoint()?.Metadata.GetMetadata<IAllowAnonymous>() is not null;
}
