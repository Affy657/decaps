using System.Buffers.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

internal sealed record GoogleIdentity(
    [property: JsonPropertyName("iss")] string? Issuer,
    [property: JsonPropertyName("aud")] string? Audience,
    [property: JsonPropertyName("exp")] long ExpiresAt,
    [property: JsonPropertyName("nonce")] string? Nonce,
    [property: JsonPropertyName("email")] string? Email,
    [property: JsonPropertyName("email_verified")] bool IsEmailVerified,
    [property: JsonPropertyName("hd")] string? Organization)
{
    private const int TokenParts = 3;
    private const string GmailDomain = "@gmail.com";

    private static readonly string[] Issuers = ["https://accounts.google.com", "accounts.google.com"];

    public static GoogleIdentity? Read(string? token)
    {
        var parts = token?.Split('.') ?? [];
        if (parts.Length != TokenParts)
        {
            return null;
        }

        try
        {
            return JsonSerializer.Deserialize<GoogleIdentity>(Base64Url.DecodeFromChars(parts[1]));
        }
        catch (Exception unreadable) when (unreadable is JsonException or FormatException)
        {
            return null;
        }
    }

    public bool IsFor(string clientId, ScreenHash screen, DateTimeOffset now) =>
        Issuers.Contains(Issuer, StringComparer.Ordinal)
        && Audience == clientId
        && Nonce == screen.Value
        && ExpiresAt > now.ToUnixTimeSeconds();

    public GoogleAddress? Address() =>
        EmailAddress.TryCreate(Email, out var email) ? new GoogleAddress(email, IsManaged(email)) : null;

    private bool IsManaged(EmailAddress email) =>
        IsEmailVerified
        && (Organization is not null || email.Value.EndsWith(GmailDomain, StringComparison.OrdinalIgnoreCase));
}
