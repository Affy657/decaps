using Decaps.Api.Assistants;

namespace Decaps.Api.IntegrationTests;

internal static class SampleAssistant
{
    public const string Client = "https://claude.ai/oauth/client";
    public const string Challenge = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
    public const string Verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";

    public static Uri Authorizations { get; } = new("/admin/assistant/authorizations", UriKind.Relative);

    public static AuthorizationBody Request { get; } = new(
        "code",
        Client,
        "https://claude.ai/api/mcp/auth_callback",
        Challenge,
        "S256");

    public static Dictionary<string, string> FormOf(string code) => new(StringComparer.Ordinal)
    {
        ["grant_type"] = "authorization_code",
        ["code"] = code,
        ["code_verifier"] = Verifier,
        ["client_id"] = Client,
        ["redirect_uri"] = Request.RedirectUri,
    };

    public static Dictionary<string, string> RefreshFormOf(string token) => new(StringComparer.Ordinal)
    {
        ["grant_type"] = "refresh_token",
        ["refresh_token"] = token,
        ["client_id"] = Client,
    };
}
