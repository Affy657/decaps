using System.Net.Http.Json;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

internal static class MemberTastes
{
    public static async Task DescribeAsync(this HttpClient member, BeerId beer, object taste)
    {
        using var described = await member.PutAsJsonAsync(
            new Uri($"/me/collection/{beer.Value}/taste", UriKind.Relative),
            taste,
            TestContext.Current.CancellationToken);
        described.EnsureSuccessStatusCode();
    }
}
