using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Domain.Beers;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class FormatCorrectionEndpointsTests(PostgresApiFixture api)
    : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private HttpClient _lucas = new();
    private HttpClient _manon = new();
    private BeerId _beer;
    private Gtin _code;

    public async ValueTask InitializeAsync()
    {
        _lucas = await api.CreateMemberClientAsync();
        _manon = await api.CreateMemberClientAsync();
        _beer = await api.AddBeerAsync();
        _code = await api.AddCodeAsync(_beer);
    }

    public ValueTask DisposeAsync()
    {
        _lucas.Dispose();
        _manon.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Corrects_the_format_for_everyone_when_the_member_picked_it()
    {
        await ScanAsync(_lucas, "can33");
        await ScanAsync(_manon);

        (await CorrectAsync(_lucas, "can50")).Should().Be(HttpStatusCode.NoContent);

        (await FormatsOfAsync(_lucas)).Should().Equal(BeerFormat.Can50);
        (await FormatsOfAsync(_manon)).Should().Equal(BeerFormat.Can50);
        (await FormatOfTheCodeAsync()).Should().Be(BeerFormat.Can50);
    }

    [Fact]
    public async Task Lets_the_member_correct_their_correction()
    {
        await ScanAsync(_lucas, "can33");
        await CorrectAsync(_lucas, "can50");

        (await CorrectAsync(_lucas, "can44")).Should().Be(HttpStatusCode.NoContent);

        (await FormatsOfAsync(_lucas)).Should().Equal(BeerFormat.Can44);
    }

    [Fact]
    public async Task Refuses_the_member_who_did_not_pick_the_format()
    {
        await ScanAsync(_lucas, "can33");
        await ScanAsync(_manon);

        (await CorrectAsync(_manon, "can50")).Should().Be(HttpStatusCode.NotFound);

        (await FormatOfTheCodeAsync()).Should().Be(BeerFormat.Can33);
    }

    [Fact]
    public async Task Refuses_a_format_that_does_not_exist()
    {
        await ScanAsync(_lucas, "can33");

        (await CorrectAsync(_lucas, "bucket")).Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Leaves_the_format_that_the_admin_settled()
    {
        await ScanAsync(_lucas, "can33");
        using var admin = await api.CreateAdminClientAsync();
        using var settled = await admin.PutAsJsonAsync(
            new Uri($"/admin/codes/{_code}", UriKind.Relative),
            new { beer = _beer.Value, isPack = false, format = "can44", volumeCentiliters = 44 },
            TestContext.Current.CancellationToken);
        settled.StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await CorrectAsync(_lucas, "can50")).Should().Be(HttpStatusCode.NotFound);

        (await FormatsOfAsync(_lucas)).Should().Equal(BeerFormat.Can44);
    }

    [Fact]
    public async Task Leaves_the_format_of_a_new_code_once_the_admin_approved_it()
    {
        _code = SampleCodes.Next();
        using var form = SampleForms.ContentOf(
            SampleForms.Addition(Guid.CreateVersion7(), _code.Value, name: "Canular Cerise"));
        using var added = await _lucas.PostAsync(new Uri("/codes", UriKind.Relative), form, TestContext.Current.CancellationToken);
        added.EnsureSuccessStatusCode();
        (await CorrectAsync(_lucas, "can44")).Should().Be(HttpStatusCode.NoContent);

        var addition = await api.InDatabaseAsync(context => context.Additions
            .Where(candidate => candidate.Gtin == _code)
            .Select(candidate => candidate.Id)
            .SingleAsync(TestContext.Current.CancellationToken));
        using var admin = await api.CreateAdminClientAsync();
        using var approved = await admin.PutAsync(
            new Uri($"/admin/additions/{addition.Value}/approval", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        approved.StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await CorrectAsync(_lucas, "can50")).Should().Be(HttpStatusCode.NotFound);
        (await FormatOfTheCodeAsync()).Should().Be(BeerFormat.Can44);
    }

    [Fact]
    public async Task Adds_the_right_format_when_another_code_had_filled_the_wrong_one()
    {
        var known = await AddKnownCodeAsync(BeerFormat.Can33, 33);
        await ScanAsync(_lucas, gtin: known.Value);
        await ScanAsync(_lucas, "can33");

        (await CorrectAsync(_lucas, "can50")).Should().Be(HttpStatusCode.NoContent);

        (await FormatsOfAsync(_lucas)).Should().Equal(BeerFormat.Can33, BeerFormat.Can50);
    }

    [Fact]
    public async Task Gives_the_others_their_format_back_when_a_mistaken_correction_is_undone()
    {
        var known = await AddKnownCodeAsync(BeerFormat.Can50, 50);
        await ScanAsync(_lucas, "can33");
        await ScanAsync(_manon);
        await ScanAsync(_manon, gtin: known.Value);

        await CorrectAsync(_lucas, "can50");
        (await FormatsOfAsync(_manon)).Should().Equal(BeerFormat.Can50);
        await CorrectAsync(_lucas, "can33");

        (await FormatsOfAsync(_manon)).Should().BeEquivalentTo([BeerFormat.Can33, BeerFormat.Can50]);
    }

    [Fact]
    public async Task Corrects_the_beer_that_the_member_says_the_code_gives()
    {
        var right = await api.AddBeerAsync();
        await ScanAsync(_lucas, "can33");
        using var claimed = await _lucas.PostAsJsonAsync(
            new Uri($"/codes/{_code}/claims", UriKind.Relative),
            new { beerId = right.Value },
            TestContext.Current.CancellationToken);
        claimed.StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await CorrectAsync(_lucas, "can50")).Should().Be(HttpStatusCode.NoContent);

        var beer = (await ReadCollectionAsync(_lucas)).Beers.Should().ContainSingle().Subject;
        beer.Id.Should().Be(right.Value);
        beer.Formats.Select(format => format.Format).Should().Equal(BeerFormat.Can50);
    }

    [Fact]
    public async Task Tells_only_the_member_who_picked_the_format_that_they_can_correct_it()
    {
        var picked = await ScanAsync(_lucas, "can33");
        var scanned = await ScanAsync(_manon);

        picked.GetProperty("isFormatPicked").GetBoolean().Should().BeTrue();
        picked.GetProperty("beer").GetProperty("formats")[0].GetProperty("correctableCode").GetString()
            .Should().Be(_code.Value);
        scanned.GetProperty("isFormatPicked").GetBoolean().Should().BeFalse();
        (await CorrectableCodesOfAsync(_lucas)).Should().Equal(_code.Value);
        (await CorrectableCodesOfAsync(_manon)).Should().ContainSingle().Which.Should().BeNull();
    }

    [Fact]
    public async Task Keeps_the_format_when_the_member_who_picked_it_leaves()
    {
        await ScanAsync(_lucas, "can33");

        using var left = await _lucas.DeleteAsync(new Uri("/me", UriKind.Relative), TestContext.Current.CancellationToken);
        left.EnsureSuccessStatusCode();

        (await FormatOfTheCodeAsync()).Should().Be(BeerFormat.Can33);
    }

    private async Task<Gtin> AddKnownCodeAsync(BeerFormat format, decimal volume)
    {
        var known = SampleCodes.Next();
        await api.InDatabaseAsync(context =>
        {
            context.BeerCodes.Add(BeerCode.Of(known, _beer, format, volume));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return known;
    }

    private async Task<JsonElement> ScanAsync(HttpClient member, string? format = null, string? gtin = null)
    {
        using var response = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = gtin ?? _code.Value, format },
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        return await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
    }

    private async Task<HttpStatusCode> CorrectAsync(HttpClient member, string format)
    {
        using var response = await member.PutAsJsonAsync(
            new Uri($"/codes/{_code}/format", UriKind.Relative),
            new { format },
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private static async Task<CollectionResponse> ReadCollectionAsync(HttpClient member) =>
        await member.GetFromJsonAsync<CollectionResponse>(
            new Uri("/me/collection", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken)
        ?? throw new InvalidOperationException("The collection is empty.");

    private static async Task<IEnumerable<OwnedFormatResponse>> OwnedFormatsOfAsync(HttpClient member) =>
        (await ReadCollectionAsync(member)).Beers.SelectMany(beer => beer.Formats);

    private static async Task<IEnumerable<BeerFormat>> FormatsOfAsync(HttpClient member) =>
        (await OwnedFormatsOfAsync(member)).Select(format => format.Format);

    private static async Task<IEnumerable<string?>> CorrectableCodesOfAsync(HttpClient member) =>
        (await OwnedFormatsOfAsync(member)).Select(format => format.CorrectableCode);

    private Task<BeerFormat?> FormatOfTheCodeAsync() => api.InDatabaseAsync(context =>
        context.BeerCodes
            .Where(code => code.Gtin == _code)
            .Select(code => code.Format)
            .SingleAsync(TestContext.Current.CancellationToken));
}
