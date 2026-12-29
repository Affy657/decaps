using System.Net.Http.Headers;
using AwesomeAssertions;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;

namespace Decaps.Api.IntegrationTests;

internal static class ClaudeTools
{
    public static async Task<McpClient> ConnectClaudeAsync(this PostgresApiFixture api)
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

    private static async Task<(string Text, bool IsError)> AskAsync(
        McpClient claude,
        string tool,
        Dictionary<string, object?>? arguments)
    {
        var result = await claude.CallToolAsync(
            tool,
            arguments ?? [],
            cancellationToken: TestContext.Current.CancellationToken);
        var text = string.Concat(result.Content.OfType<TextContentBlock>().Select(block => block.Text));
        return (text, result.IsError == true);
    }
}
