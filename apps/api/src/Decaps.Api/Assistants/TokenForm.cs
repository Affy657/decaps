using System.Text.Json.Serialization;
using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;

namespace Decaps.Api.Assistants;

internal sealed class TokenForm(IFormCollection form)
{
    public const string CodeGrant = "authorization_code";
    public const string RefreshGrant = "refresh_token";

    public string? Grant => Read("grant_type");

    public string? Client => Read("client_id");

    public string? Verifier => Read("code_verifier");

    public string? Resource => Read("resource");

    public AssistantSecret? Code => ReadSecret("code");

    public AssistantSecret? Refresh => ReadSecret(RefreshGrant);

    private AssistantSecret? ReadSecret(string name) => Read(name) is { } value ? new AssistantSecret(value) : null;

    private string? Read(string name) => form.TryGetValue(name, out var values) && values is [{ Length: > 0 } value] ? value : null;
}

public sealed record TokenResponse(
    [property: JsonPropertyName("access_token")] string AccessToken,
    [property: JsonPropertyName("token_type")] string Type,
    [property: JsonPropertyName("expires_in")] int ExpiresIn,
    [property: JsonPropertyName("refresh_token")] string RefreshToken)
{
    public static TokenResponse From(GivenTokens given) => new(
        given.Tokens.Access.Value,
        "Bearer",
        (int)given.Lifetime.TotalSeconds,
        given.Tokens.Refresh.Value);
}

public sealed record TokenRefusal([property: JsonPropertyName("error")] string Error);
