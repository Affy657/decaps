using System.Net.Http.Json;
using Decaps.Api.Collections;
using Decaps.Domain.Beers;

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

    public static async Task<NewBeer> CollectAsync(this HttpClient member, Gtin code)
    {
        using var scanned = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = code.Value, format = "bottle33" },
            TestContext.Current.CancellationToken);
        return (NewBeer)(await scanned.Content.ReadFromJsonAsync<ScanResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;
    }
}
