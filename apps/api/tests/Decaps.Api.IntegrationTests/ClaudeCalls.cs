using System.Net.Http.Headers;
using System.Text.Json;
using AwesomeAssertions;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;

namespace Decaps.Api.IntegrationTests;

internal static class ClaudeCalls
{
    public static async Task<McpClient> ConnectAsync(PostgresApiFixture api)
    {
        var client = api.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", await api.OpenAssistantAsync());
        return await McpClient.CreateAsync(
            new HttpClientTransport(
                new HttpClientTransportOptions
                {
                    Endpoint = new Uri(client.BaseAddress!, "/api/mcp"),
                    TransportMode = HttpTransportMode.StreamableHttp,
                },
                client,
                ownsHttpClient: true),
            cancellationToken: TestContext.Current.CancellationToken);
    }

    public static T Read<T>(string text) => JsonSerializer.Deserialize<T>(text, ApiJson.Options)!;

    public static async Task<string> CallAsync(
        McpClient claude,
        string tool,
        Dictionary<string, object?>? arguments = null)
    {
        var (text, isError) = await AskAsync(claude, tool, arguments);
        isError.Should().BeFalse(text);
        return text;
    }

    public static async Task RefuseAsync(
        McpClient claude,
        string tool,
        Dictionary<string, object?> arguments,
        string reason)
    {
        var (text, isError) = await AskAsync(claude, tool, arguments);
        isError.Should().BeTrue();
        text.Should().EndWith($": {reason}");
    }

    public static async Task<(string Text, bool IsError)> AskAsync(
        McpClient claude,
        string tool,
        Dictionary<string, object?>? arguments = null)
    {
        var result = await claude.CallToolAsync(
            tool,
            arguments ?? [],
            cancellationToken: TestContext.Current.CancellationToken);
        var text = string.Concat(result.Content.OfType<TextContentBlock>().Select(block => block.Text));
        return (text, result.IsError == true);
    }
}
