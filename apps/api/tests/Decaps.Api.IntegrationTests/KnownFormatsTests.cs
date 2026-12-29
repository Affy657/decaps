using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Domain.Beers;
using Decaps.Tests;

namespace Decaps.Api.IntegrationTests;

public sealed class KnownFormatsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private HttpClient _adrien = new();

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _adrien = await api.CreateMemberClientAsync();

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Tells_once_each_format_that_the_codes_of_a_beer_have()
    {
        var beer = await api.AddBeerAsync();
        await AddCodesAsync(
            BeerCode.Of(SampleCodes.Next(), beer, BeerFormat.Bottle75, 75),
            BeerCode.Of(SampleCodes.Next(), beer, BeerFormat.Bottle33, 33),
            BeerCode.Of(SampleCodes.Next(), beer, BeerFormat.Bottle33, 33),
            BeerCode.Of(SampleCodes.Next(), beer, format: null, volumeCentiliters: null),
            BeerCode.OfPack(SampleCodes.Next(), beer),
            BeerCode.Of(SampleCodes.Next(), await api.AddBeerAsync(), BeerFormat.Can33, 33));
        await ScanAsync(await api.AddCodeAsync(beer), "can50");

        (await ReadKnownFormatsAsync()).Should().Equal(BeerFormat.Can50, BeerFormat.Bottle33, BeerFormat.Bottle75);
    }

    [Fact]
    public async Task Waits_for_the_check_of_a_code_before_showing_its_format_to_the_others()
    {
        var beer = await api.AddBeerAsync();
        await ScanAsync(await api.AddCodeAsync(beer), "can50");
        using var lucas = await api.CreateMemberClientAsync();
        using var form = SampleForms.ContentOf(
            SampleForms.Addition(Guid.CreateVersion7(), SampleCodes.Next().Value, beerId: beer.Value));
        using var added = await lucas.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);
        added.EnsureSuccessStatusCode();

        (await ReadKnownFormatsAsync()).Should().Equal(BeerFormat.Can50);
        (await ReadKnownFormatsAsync(lucas)).Should().Equal(BeerFormat.Can50, BeerFormat.Bottle33);
    }

    [Fact]
    public async Task Counts_the_formats_of_the_member_even_when_their_code_went_to_another_beer()
    {
        var beer = await api.AddBeerAsync();
        var code = await api.AddCodeAsync(beer);
        await ScanAsync(code, "can50");
        using var admin = await api.CreateAdminClientAsync();
        using var moved = await admin.PutAsJsonAsync(
            new Uri($"/admin/codes/{code.Value}", UriKind.Relative),
            new { beer = (await api.AddBeerAsync()).Value, format = "can50", volumeCentiliters = 50, isPack = false },
            Cancelled);
        moved.EnsureSuccessStatusCode();

        (await ReadKnownFormatsAsync()).Should().Equal(BeerFormat.Can50);
    }

    private Task<int> AddCodesAsync(params BeerCode[] codes) => api.InDatabaseAsync(context =>
    {
        context.AddRange(codes);
        return context.SaveChangesAsync(Cancelled);
    });

    private async Task ScanAsync(Gtin code, string format)
    {
        using var response = await _adrien.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = code.Value, format },
            Cancelled);
        response.EnsureSuccessStatusCode();
    }

    private Task<IReadOnlyList<BeerFormat>> ReadKnownFormatsAsync() => ReadKnownFormatsAsync(_adrien);

    private static async Task<IReadOnlyList<BeerFormat>> ReadKnownFormatsAsync(HttpClient member) =>
        (await member.ReadAsync<CollectionResponse>("/me/collection")).Beers.Single().KnownFormats;
}
