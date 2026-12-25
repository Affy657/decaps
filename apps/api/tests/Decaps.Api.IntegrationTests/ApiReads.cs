using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

internal static class ApiReads
{
    public static async Task<T> ReadAsync<T>(this HttpClient reader, string path) =>
        await reader.GetFromJsonAsync<T>(
            new Uri(path, UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken)
        ?? throw new InvalidOperationException($"{path} answered nothing.");

    public static async Task<T> ReadAsync<T>(this HttpClient reader, string path, HttpStatusCode expected)
    {
        using var response = await reader.GetAsync(new Uri(path, UriKind.Relative), TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(expected);
        var content = await response.Content.ReadFromJsonAsync<T>(ApiJson.Options, TestContext.Current.CancellationToken);
        return content ?? throw new InvalidOperationException($"{path} answered nothing.");
    }
}
