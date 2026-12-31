using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class CollectionEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string ScansPath = "/me/scans";
    private const string CollectionPath = "/me/collection";

    private HttpClient _adrien = new();

    public async ValueTask InitializeAsync() => _adrien = await api.CreateMemberClientAsync();

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Answers_a_first_scan_with_everything_the_screen_shows()
    {
        using var answer = await ScanAsync(PostgresApiFixture.CanCode);

        var root = answer.RootElement;
        root.GetProperty("outcome").GetString().Should().Be("newBeer");
        root.GetProperty("format").GetString().Should().Be("can50");
        root.GetProperty("beerCount").GetInt32().Should().Be(1);
        root.GetProperty("earnedExperience").GetInt32().Should().Be(25);
        root.GetProperty("gainedTier").ValueKind.Should().Be(JsonValueKind.Null);
        root.GetProperty("newTraits").Deserialize<NewTraitsResponse>(ApiJson.Options)
            .Should().Be(new NewTraitsResponse(BeerColor.Blonde, BeerStyle.Abbey, "La Factice"));
        root.GetProperty("beer").GetProperty("name").GetString().Should().Be("La Factice Blonde");
        root.GetProperty("beer").GetProperty("style").GetString().Should().Be("abbey");
        root.GetProperty("beer").GetProperty("formats")[0].GetProperty("volumeCentiliters").GetDecimal().Should().Be(50);
        root.GetProperty("progress").Deserialize<ProgressResponse>(ApiJson.Options).Should().BeEquivalentTo(
            new ProgressResponse(Experience: 25, Level: 1, LevelProgress: 15 / 25d, RemainingExperience: 10, Tier: null),
            options => options.Using<double>(ratio => ratio.Subject.Should().BeApproximately(ratio.Expectation, 0.0001))
                .WhenTypeIs<double>());
    }

    [Fact]
    public async Task Tells_the_tier_that_a_scan_gives()
    {
        for (var added = 0; added < 3; added++)
        {
            var other = await api.AddCodeAsync(await api.AddBeerAsync());
            (await OutcomeAsync(other.Value, "can50")).Should().Be("newBeer");
        }

        using var answer = await ScanAsync(PostgresApiFixture.CanCode);

        answer.RootElement.GetProperty("gainedTier").GetString().Should().Be("copper");
        answer.RootElement.GetProperty("progress").GetProperty("tier").GetString().Should().Be("copper");
    }

    [Fact]
    public async Task Follows_the_scans_of_a_member()
    {
        (await OutcomeAsync(PostgresApiFixture.KnownCode)).Should().Be("formatNeeded");
        (await OutcomeAsync(PostgresApiFixture.KnownCode, "bottle33")).Should().Be("newBeer");
        (await OutcomeAsync(PostgresApiFixture.CanCode)).Should().Be("newFormat");
        (await OutcomeAsync(PostgresApiFixture.CanCode)).Should().Be("alreadyOwned");
        (await OutcomeAsync(PostgresApiFixture.PackCode)).Should().Be("pack");
        (await OutcomeAsync(PostgresApiFixture.LonePackCode)).Should().Be("pack");
        (await OutcomeAsync("02000000009902")).Should().Be("unknownCode");

        var collection = await ReadAsync(_adrien);
        collection.Progress.Experience.Should().Be(30);
        collection.FirstTimes.Should().BeEquivalentTo(
            new FirstTimesResponse([BeerColor.Blonde], [BeerStyle.Abbey], BrandCount: 1));
        collection.Tiers.Select(step => (step.Tier, step.Level, step.RemainingExperience)).Should().StartWith(
            [(Tier.Copper, 3, 45), (Tier.Silver, 6, 255)]);
        collection.ExperienceGains.Should().Be(new ExperienceGainsResponse(
            NewBeer: 10, NewFormat: 5, NewColor: 5, NewStyle: 5, NewBrand: 5, DiscoveredBeer: 5, NewCode: 5, BeerPhoto: 5, Correction: 5));
        collection.Beers.Should().ContainSingle().Which.Formats
            .Select(format => (format.Format, format.VolumeCentiliters))
            .Should().Equal((BeerFormat.Bottle33, null), (BeerFormat.Can50, 50m));
    }

    [Fact]
    public async Task Keeps_the_format_that_the_first_member_picked()
    {
        var code = SampleCodes.Next();
        await api.InDatabaseAsync(context =>
        {
            context.BeerCodes.Add(BeerCode.Of(code, PostgresApiFixture.Blonde, format: null, volumeCentiliters: 35.5m));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });

        (await OutcomeAsync(code.Value)).Should().Be("formatNeeded");
        (await OutcomeAsync(code.Value, "bottle33")).Should().Be("newBeer");
        (await OutcomeAsync(code.Value, "can50")).Should().Be("alreadyOwned");
        (await OutcomeAsync(code.Value)).Should().Be("alreadyOwned");

        var stored = await api.InDatabaseAsync(context =>
            context.BeerCodes.AsNoTracking().SingleAsync(known => known.Gtin == code, TestContext.Current.CancellationToken));
        (stored.Format, stored.VolumeCentiliters).Should().Be((BeerFormat.Bottle33, 35.5m));
    }

    [Fact]
    public async Task Gives_the_same_answer_to_a_scan_sent_again()
    {
        var scan = Guid.CreateVersion7();

        using var first = await ScanAsync(PostgresApiFixture.CanCode, scan: scan);
        using var second = await ScanAsync(PostgresApiFixture.CanCode, scan: scan);

        JsonElement.DeepEquals(first.RootElement, second.RootElement).Should().BeTrue();
    }

    [Fact]
    public async Task Adds_a_beer_once_when_the_member_taps_many_times()
    {
        var outcomes = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => OutcomeAsync(PostgresApiFixture.CanCode)));

        outcomes.Should().ContainSingle(outcome => outcome == "newBeer");
        outcomes.Should().HaveCount(8).And.OnlyContain(outcome => outcome == "newBeer" || outcome == "alreadyOwned");
        (await ReadAsync(_adrien)).Beers.Should().ContainSingle();
    }

    [Fact]
    public async Task Keeps_the_collections_of_two_members_apart()
    {
        using var lucas = await api.CreateMemberClientAsync();
        await OutcomeAsync(PostgresApiFixture.CanCode);

        (await ReadAsync(lucas)).Beers.Should().BeEmpty();
        (await ReadAsync(_adrien)).Beers.Should().ContainSingle();
    }

    [Fact]
    public async Task Looks_up_a_code_without_adding_its_beer()
    {
        using var lucas = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde);
        await FollowAsync(lucas);

        using var answer = await LookUpAsync(PostgresApiFixture.CanCode);

        var root = answer.RootElement;
        root.GetProperty("outcome").GetString().Should().Be("notOwned");
        root.GetProperty("format").GetString().Should().Be("can50");
        root.GetProperty("catalogBeer").GetProperty("name").GetString().Should().Be("La Factice Blonde");
        root.GetProperty("catalogBeer").GetProperty("friends").GetArrayLength().Should().Be(1);
        (await ReadAsync(_adrien)).Beers.Should().BeEmpty();
    }

    [Fact]
    public async Task Compares_a_code_with_the_collection()
    {
        (await LookUpOutcomeAsync(PostgresApiFixture.CanCode)).Should().Be("notOwned");
        await OutcomeAsync(PostgresApiFixture.CanCode);

        (await LookUpOutcomeAsync(PostgresApiFixture.CanCode)).Should().Be("alreadyOwned");
        (await LookUpOutcomeAsync(PostgresApiFixture.KnownCode)).Should().Be("otherFormatOwned");
        (await LookUpOutcomeAsync(PostgresApiFixture.PackCode)).Should().Be("pack");
        (await LookUpOutcomeAsync("02000000009902")).Should().Be("unknownCode");
        (await ReadAsync(_adrien)).Beers.Should().ContainSingle().Which.Formats.Should().ContainSingle();
    }

    [Fact]
    public async Task Tells_what_an_addition_brings_before_it_is_made()
    {
        using var missing = await LookUpAsync(PostgresApiFixture.CanCode);
        missing.RootElement.GetProperty("earnedExperience").GetInt32().Should().Be(25);
        missing.RootElement.GetProperty("newTraits").GetProperty("style").GetString().Should().Be("abbey");
        missing.RootElement.GetProperty("experienceGains").GetProperty("newBeer").GetInt32().Should().Be(10);
        missing.RootElement.GetProperty("progress").GetProperty("experience").GetInt32().Should().Be(0);
        missing.RootElement.GetProperty("discovered").GetBoolean().Should().BeFalse();
        missing.RootElement.GetProperty("beerCount").GetInt32().Should().Be(1);

        using var added = await ScanAsync(PostgresApiFixture.CanCode);

        ShouldMatch(missing, added, "nextProgress", "progress");
        ShouldMatch(missing, added, "gainedTier", "gainedTier");

        using var other = await LookUpAsync(PostgresApiFixture.KnownCode);
        other.RootElement.GetProperty("earnedExperience").GetInt32().Should().Be(5);
        other.RootElement.GetProperty("progress").GetProperty("experience").GetInt32().Should().Be(25);
        other.RootElement.GetProperty("nextProgress").GetProperty("experience").GetInt32().Should().Be(30);
        other.RootElement.GetProperty("gainedTier").ValueKind.Should().Be(JsonValueKind.Null);
    }

    private static void ShouldMatch(JsonDocument announced, JsonDocument added, string before, string after) =>
        announced.RootElement.GetProperty(before).GetRawText()
            .Should().Be(added.RootElement.GetProperty(after).GetRawText());

    [Fact]
    public async Task Adds_the_beer_and_its_opinion_in_one_call()
    {
        using var response = await JudgeAsync("""{ "rating": 4.5, "liked": true, "taste": { "bitter": 4 } }""");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var beer = (await ReadAsync(_adrien)).Beers.Should().ContainSingle().Subject;
        (beer.Rating, beer.Liked, beer.Taste.Bitter).Should().Be((4.5m, true, 4));
    }

    [Theory]
    [InlineData("""{ "rating": 4.7, "liked": true, "taste": {} }""")]
    [InlineData("""{ "rating": 6, "liked": true, "taste": {} }""")]
    [InlineData("""{ "rating": null, "liked": true, "taste": { "bitter": 9 } }""")]
    [InlineData("""{ "rating": null, "liked": true, "taste": null }""")]
    [InlineData("""{ "rating": null, "liked": true }""")]
    public async Task Refuses_an_invented_opinion_without_adding_the_beer(string opinion)
    {
        using var response = await JudgeAsync(opinion);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ReadAsync(_adrien)).Beers.Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_to_look_up_an_invalid_code()
    {
        using var response = await _adrien.GetAsync(CodePath("not-a-code"), TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken)).Should().Contain("invalidGtin");
    }

    [Fact]
    public async Task Refuses_an_invalid_code()
    {
        using var response = await PostAsync("not-a-code", format: null, Guid.CreateVersion7());

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken)).Should().Contain("invalidGtin");
    }

    [Theory]
    [InlineData("""{ "gtin": "02000000000022", "format": null }""")]
    [InlineData("""{ "scanId": "019b4f6e-0000-7000-8000-000000000001", "format": null }""")]
    [InlineData("""{ "scanId": "019b4f6e-0000-7000-8000-000000000001", "gtin": null, "format": null }""")]
    [InlineData("""{ "scanId": "019b4f6e-0000-7000-8000-000000000001", "gtin": "02000000000022" }""")]
    [InlineData("""{ "scanId": "019b4f6e-0000-7000-8000-000000000001", "gtin": "02000000000022", "format": 99 }""")]
    [InlineData("""{ "scanId": "019b4f6e-0000-7000-8000-000000000001", "gtin": "02000000000022", "format": "bucket" }""")]
    [InlineData("""{ "scanId": "019b4f6e-0000-7000-8000-000000000001", "gtin": "02000000000015", "format": "slimCan33,can33" }""")]
    [InlineData("""{ "scanId": "019b4f6e-0000-7000-8000-000000000001", "gtin": "02000000000015", "format": "Can33" }""")]
    [InlineData("""{ "scanId": "00000000-0000-0000-0000-000000000000", "gtin": "02000000000022", "format": null }""")]
    public async Task Refuses_an_incomplete_or_invented_scan(string json)
    {
        using var body = new StringContent(json, Encoding.UTF8, "application/json");

        using var response = await _adrien.PostAsync(
            new Uri(ScansPath, UriKind.Relative),
            body,
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ReadAsync(_adrien)).Beers.Should().BeEmpty();
    }

    [Theory]
    [InlineData("/me/collection")]
    [InlineData("/api/me/collection")]
    public async Task Sends_a_visitor_away(string path)
    {
        using var visitor = api.CreateClient();
        using var stranger = api.CreateClientWithSession("unknown");
        using var late = await api.CreateMemberClientAsync(sessionLength: TimeSpan.Zero);

        foreach (var client in new[] { visitor, stranger, late })
        {
            using var response = await client.GetAsync(
                new Uri(path, UriKind.Relative),
                TestContext.Current.CancellationToken);

            response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
            response.Content.Headers.ContentType!.MediaType.Should().Be("application/problem+json");
        }
    }

    private static async Task<CollectionResponse> ReadAsync(HttpClient member) =>
        (await member.GetFromJsonAsync<CollectionResponse>(
            new Uri(CollectionPath, UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;

    private static Uri CodePath(string code) => new($"/codes/{code}", UriKind.Relative);

    private async Task FollowAsync(HttpClient followed)
    {
        var profile = await followed.GetFromJsonAsync<JsonElement>(
            new Uri("/me", UriKind.Relative),
            TestContext.Current.CancellationToken);
        using var response = await _adrien.PutAsync(
            new Uri($"/me/following/{profile.GetProperty("username").GetString()}", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        response.EnsureSuccessStatusCode();
    }

    private async Task<string?> LookUpOutcomeAsync(string code)
    {
        using var answer = await LookUpAsync(code);
        return answer.RootElement.GetProperty("outcome").GetString();
    }

    private async Task<JsonDocument> LookUpAsync(string code) =>
        (await _adrien.GetFromJsonAsync<JsonDocument>(CodePath(code), TestContext.Current.CancellationToken))!;

    private async Task<string?> OutcomeAsync(string code, string? format = null)
    {
        using var answer = await ScanAsync(code, format);
        return answer.RootElement.GetProperty("outcome").GetString();
    }

    private async Task<JsonDocument> ScanAsync(string code, string? format = null, Guid? scan = null)
    {
        using var response = await PostAsync(code, format, scan ?? Guid.CreateVersion7());
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        return await JsonDocument.ParseAsync(
            await response.Content.ReadAsStreamAsync(TestContext.Current.CancellationToken),
            cancellationToken: TestContext.Current.CancellationToken);
    }

    private async Task<HttpResponseMessage> JudgeAsync(string opinion)
    {
        using var body = new StringContent(
            $$"""{ "scanId": "{{Guid.CreateVersion7()}}", "gtin": "{{PostgresApiFixture.CanCode}}", "format": null, "opinion": {{opinion}} }""",
            Encoding.UTF8,
            "application/json");
        return await _adrien.PostAsync(new Uri(ScansPath, UriKind.Relative), body, TestContext.Current.CancellationToken);
    }

    private Task<HttpResponseMessage> PostAsync(string gtin, string? format, Guid scanId) =>
        _adrien.PostAsJsonAsync(
            new Uri(ScansPath, UriKind.Relative),
            new { scanId, gtin, format },
            TestContext.Current.CancellationToken);
}
