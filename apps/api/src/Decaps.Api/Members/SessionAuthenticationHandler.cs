using System.Security.Claims;
using System.Text.Encodings.Web;
using Decaps.Application.Members;
using Decaps.Domain.Members;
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
    public const string CookieName = "__session";

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (IsOpenToVisitors() || !Request.Cookies.TryGetValue(CookieName, out var token))
        {
            return AuthenticateResult.NoResult();
        }

        var member = await findSignedInMember.ExecuteAsync(new SessionToken(token), Context.RequestAborted);
        if (member is null)
        {
            return AuthenticateResult.Fail("The session is unknown or expired.");
        }

        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, member.Value.Value.ToString())],
            SchemeName);
        return AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(identity), SchemeName));
    }

    private bool IsOpenToVisitors() => Context.GetEndpoint()?.Metadata.GetMetadata<IAllowAnonymous>() is not null;
}
