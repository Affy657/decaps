using System.Buffers.Text;
using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.WebUtilities;

namespace Decaps.Api.IntegrationTests;

public sealed class FakeGoogle : HttpMessageHandler
{
    public const string ClientId = "decaps-client";
    public const string ClientSecret = "decaps-secret";
    public const string ReturnAddress = "http://localhost:5183/api/auth/google/return";
    public const string CodeOfAnOutage = "outage";
    public const string CodeOfABug = "bug";
    public const string UnreadableCode = "unreadable";

    private readonly ConcurrentDictionary<string, string> _tokens = new(StringComparer.Ordinal);

    public static Dictionary<string, object?> IdentityOf(string email, string nonce) => new(StringComparer.Ordinal)
    {
        ["iss"] = "https://accounts.google.com",
        ["aud"] = ClientId,
        ["exp"] = TimeProvider.System.GetUtcNow().AddHours(1).ToUnixTimeSeconds(),
        ["nonce"] = nonce,
        ["email"] = email,
        ["email_verified"] = true,
    };

    public string GiveCodeFor(Dictionary<string, object?> identity)
    {
        var code = Guid.CreateVersion7().ToString();
        _tokens[code] = $"header.{Base64Url.EncodeToString(JsonSerializer.SerializeToUtf8Bytes(identity))}.signature";
        return code;
    }

    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request,
        CancellationToken cancellationToken)
    {
        var form = QueryHelpers.ParseQuery(await request.Content!.ReadAsStringAsync(cancellationToken));
        if (form["code"] == CodeOfAnOutage)
        {
            throw new HttpRequestException("down");
        }

        if (form["code"] == CodeOfABug)
        {
            throw new InvalidOperationException("bug");
        }

        if (form["code"] == UnreadableCode)
        {
            return Answer("not a token");
        }

        return request.RequestUri == new Uri("https://oauth2.googleapis.com/token")
            && form["client_id"] == ClientId
            && form["client_secret"] == ClientSecret
            && form["redirect_uri"] == ReturnAddress
            && form["grant_type"] == "authorization_code"
            && _tokens.TryRemove(form["code"].ToString(), out var token)
                ? Answer(token)
                : new HttpResponseMessage(HttpStatusCode.BadRequest);
    }

    private static HttpResponseMessage Answer(string token) =>
        new(HttpStatusCode.OK) { Content = JsonContent.Create(new { id_token = token }) };
}
