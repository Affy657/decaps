using System.Buffers.Text;
using System.Text.Json;

namespace Decaps.Infrastructure.Members;

internal static class PasskeyClientData
{
    private static readonly JsonSerializerOptions Web = new(JsonSerializerDefaults.Web);

    public static string? ReadChallenge(string clientData)
    {
        try
        {
            var content = JsonSerializer.Deserialize<Content>(Base64Url.DecodeFromChars(clientData), Web);
            return Base64Url.IsValid(content?.Challenge) ? content?.Challenge : null;
        }
        catch (Exception failure) when (failure is JsonException or FormatException)
        {
            return null;
        }
    }

    private sealed record Content(string? Challenge);
}
