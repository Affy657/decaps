using System.Net.Http.Json;

namespace Decaps.Api.IntegrationTests;

internal static class ApiReads
{
    public static async Task<T> ReadAsync<T>(this HttpClient reader, string path) =>
        await reader.GetFromJsonAsync<T>(
            new Uri(path, UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken)
        ?? throw new InvalidOperationException($"{path} answered nothing.");
}
