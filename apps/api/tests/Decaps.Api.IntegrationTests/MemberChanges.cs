using System.Net.Http.Json;
using Decaps.Api.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;

namespace Decaps.Api.IntegrationTests;

internal static class MemberChanges
{
    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public static async Task SuggestAsync(this HttpClient member, BeerId beer, BeerField field, string value)
    {
        using var suggested = await member.PostAsJsonAsync(
            new Uri($"/beers/{beer.Value}/change-requests", UriKind.Relative),
            new { corrections = new[] { new { field, value } } },
            ApiJson.Options,
            Cancelled);
        suggested.EnsureSuccessStatusCode();
    }

    public static async Task ApproveChangeAsync(this HttpClient admin, BeerId beer)
    {
        var change = await admin.ReadChangeAsync(beer);
        using var approved = await admin.PutAsJsonAsync(
            new Uri($"/admin/change-requests/{change.Id}/approval", UriKind.Relative),
            new { fields = change.Corrections.Select(correction => correction.Field) },
            ApiJson.Options,
            Cancelled);
        approved.EnsureSuccessStatusCode();
    }

    public static async Task RejectChangeAsync(this HttpClient admin, BeerId beer)
    {
        var change = await admin.ReadChangeAsync(beer);
        using var rejected = await admin.PutAsync(
            new Uri($"/admin/change-requests/{change.Id}/rejection", UriKind.Relative),
            content: null,
            Cancelled);
        rejected.EnsureSuccessStatusCode();
    }

    private static async Task<ChangeToCheckResponse> ReadChangeAsync(this HttpClient admin, BeerId beer) =>
        (await admin.ReadAsync<ReviewsResponse>("/admin/reviews")).ChangeRequests
            .Single(waiting => waiting.Beer.Id == beer.Value);
}
