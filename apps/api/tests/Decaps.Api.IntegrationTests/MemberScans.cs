using System.Net.Http.Json;

namespace Decaps.Api.IntegrationTests;

internal static class MemberScans
{
    public static async Task ScanAsync(this HttpClient member, string code, string format = "can50")
    {
        using var scanned = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = code, format },
            TestContext.Current.CancellationToken);
        scanned.EnsureSuccessStatusCode();
    }
}
