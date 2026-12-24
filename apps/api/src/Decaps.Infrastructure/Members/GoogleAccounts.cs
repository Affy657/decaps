using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Members;

public sealed partial class GoogleAccounts(
    HttpClient http,
    IOptions<SignInOptions> options,
    TimeProvider time,
    ILogger<GoogleAccounts> logger) : IGoogleAccounts
{
    public static readonly Uri Address = new("https://oauth2.googleapis.com/");

    private const string SignInPage = "https://accounts.google.com/o/oauth2/v2/auth";

    private static readonly Uri Token = new("token", UriKind.Relative);

    public Uri SignInAddress(ScreenHash screen, string state)
    {
        var parameters = new Dictionary<string, string>(StringComparer.Ordinal)
        {
            ["client_id"] = options.Value.GoogleClientId,
            ["redirect_uri"] = options.Value.GoogleReturnAddress,
            ["response_type"] = "code",
            ["scope"] = "openid email",
            ["state"] = state,
            ["nonce"] = screen.Value,
            ["prompt"] = "select_account",
        };
        var query = parameters.Select(parameter => $"{parameter.Key}={Uri.EscapeDataString(parameter.Value)}");
        return new Uri($"{SignInPage}?{string.Join('&', query)}");
    }

    public async Task<GoogleAddress?> ReadAddressAsync(
        string code,
        ScreenHash screen,
        CancellationToken cancellationToken)
    {
        try
        {
            var identity = GoogleIdentity.Read(await ExchangeAsync(code, cancellationToken));
            if (identity?.IsFor(options.Value.GoogleClientId, screen, time.GetUtcNow()) == true)
            {
                return identity.Address();
            }

            LogMismatch(logger);
            return null;
        }
        catch (Exception failure)
            when (failure is HttpRequestException or JsonException
                || (failure is TaskCanceledException && !cancellationToken.IsCancellationRequested))
        {
            LogFailure(logger, failure);
            return null;
        }
    }

    private async Task<string?> ExchangeAsync(string code, CancellationToken cancellationToken)
    {
        using var form = new FormUrlEncodedContent(new Dictionary<string, string>(StringComparer.Ordinal)
        {
            ["code"] = code,
            ["client_id"] = options.Value.GoogleClientId,
            ["client_secret"] = options.Value.GoogleClientSecret,
            ["redirect_uri"] = options.Value.GoogleReturnAddress,
            ["grant_type"] = "authorization_code",
        });
        using var response = await http.PostAsync(Token, form, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            LogRefusal(logger, (int)response.StatusCode);
            return null;
        }

        return (await response.Content.ReadFromJsonAsync<TokenAnswer>(cancellationToken))?.IdentityToken;
    }

    [LoggerMessage(LogLevel.Warning, "Google refused a code with the status {Status}.")]
    private static partial void LogRefusal(ILogger logger, int status);

    [LoggerMessage(LogLevel.Warning, "Google gave no identity for this sign-in.")]
    private static partial void LogMismatch(ILogger logger);

    [LoggerMessage(LogLevel.Error, "Google did not answer.")]
    private static partial void LogFailure(ILogger logger, Exception failure);

    private sealed record TokenAnswer([property: JsonPropertyName("id_token")] string? IdentityToken);
}
