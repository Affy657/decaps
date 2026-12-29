using System.Security.Claims;
using System.Text.Encodings.Web;
using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;

namespace Decaps.Api.Assistants;

public sealed class AssistantAuthenticationHandler(
    FindAssistant findAssistant,
    AssistantAddresses addresses,
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder) : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    public const string SchemeName = "Assistant";

    private const string Bearer = "Bearer ";

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (ReadToken() is not { } token)
        {
            return AuthenticateResult.NoResult();
        }

        if (await findAssistant.ExecuteAsync(token, Context.RequestAborted) is not { } admin)
        {
            return AuthenticateResult.Fail("The token is unknown or expired.");
        }

        var identity = new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, admin.Value.ToString())], SchemeName);
        return AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(identity), SchemeName));
    }

    protected override Task HandleChallengeAsync(AuthenticationProperties properties)
    {
        var error = ReadToken() is null ? string.Empty : ", error=\"invalid_token\"";
        Response.StatusCode = StatusCodes.Status401Unauthorized;
        Response.Headers.WWWAuthenticate = $"{Bearer}resource_metadata=\"{addresses.ResourceMetadata}\"{error}";
        return Task.CompletedTask;
    }

    private AssistantSecret? ReadToken()
    {
        var header = Request.Headers.Authorization.ToString();
        return header.StartsWith(Bearer, StringComparison.OrdinalIgnoreCase)
            ? new AssistantSecret(header[Bearer.Length..].Trim())
            : null;
    }
}
