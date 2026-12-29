using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

internal static class BeerMerge
{
    public static async Task MergeAsync(this HttpClient admin, BeerId kept, BeerId duplicate)
    {
        using var merged = await admin.PostAsJsonAsync(
            new Uri("/admin/beers/merge", UriKind.Relative),
            new { kept = kept.Value, duplicate = duplicate.Value },
            TestContext.Current.CancellationToken);
        merged.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
