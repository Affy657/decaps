using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Api.IntegrationTests;

public sealed class ScanLimitEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private static readonly DateTimeOffset Now = DateTimeOffset.UtcNow;
    private static readonly int MostAtOnce = Enumerable.Range(1, 100)
        .First(count => ScanLimits.WaitAfter(Enumerable.Repeat(Now, count), Now) > TimeSpan.Zero);

    [Fact]
    public async Task Leaves_a_new_beer_out_once_the_limit_is_reached()
    {
        using var member = await api.CreateMemberClientAsync(name: "Camille");
        await CollectAsync("Camille", MostAtOnce);

        var known = await ScanAsync(member, PostgresApiFixture.CanCode);
        var unknown = await ScanAsync(member, "02000000009902");

        known.GetProperty("outcome").GetString().Should().Be("limitReached");
        known.GetProperty("waitSeconds").GetInt32().Should().BeInRange(1, 600);
        known.GetProperty("scannedBeer").GetProperty("id").GetGuid().Should().Be(PostgresApiFixture.Blonde.Value);
        known.GetProperty("scannedBeer").GetProperty("format").GetString().Should().Be("can50");
        unknown.GetProperty("outcome").GetString().Should().Be("limitReached");
        unknown.GetProperty("scannedBeer").ValueKind.Should().Be(JsonValueKind.Null);
        (await CountAsync(member)).Should().Be(MostAtOnce);
    }

    [Fact]
    public async Task Still_shows_a_known_beer_once_the_limit_is_reached()
    {
        using var member = await api.CreateMemberClientAsync(name: "Manon");
        await CollectAsync("Manon", MostAtOnce);

        var known = await LookUpAsync(member, PostgresApiFixture.CanCode);
        var unknown = await LookUpAsync(member, "02000000009902");

        known.GetProperty("outcome").GetString().Should().Be("notOwned");
        unknown.GetProperty("outcome").GetString().Should().Be("limitReached");
    }

    [Fact]
    public async Task Still_counts_the_beers_that_the_member_removed()
    {
        using var member = await api.CreateMemberClientAsync(name: "Lucas");
        var beers = await CollectAsync("Lucas", MostAtOnce);

        using var removed = await member.DeleteAsync(
            new Uri($"/me/collection/{beers[0].Value}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        removed.EnsureSuccessStatusCode();
        (await ScanAsync(member, PostgresApiFixture.CanCode)).GetProperty("outcome").GetString().Should().Be("limitReached");
    }

    [Fact]
    public async Task Takes_only_the_beers_that_are_left_when_scans_arrive_together()
    {
        using var member = await api.CreateMemberClientAsync(name: "Adrien");
        await CollectAsync("Adrien", MostAtOnce - 2);
        var codes = new List<Gtin>();
        for (var rank = 0; rank < 6; rank++)
        {
            codes.Add(await api.AddCodeAsync(await api.AddBeerAsync()));
        }

        var answers = await Task.WhenAll(codes.Select(code => ScanAsync(member, code.Value)));

        var outcomes = answers.Select(answer => answer.GetProperty("outcome").GetString()).ToList();
        outcomes.Count(outcome => outcome == "newBeer").Should().Be(2);
        outcomes.Count(outcome => outcome == "limitReached").Should().Be(4);
        (await CountAsync(member)).Should().Be(MostAtOnce);
    }

    private static async Task<JsonElement> LookUpAsync(HttpClient member, string code) =>
        await member.GetFromJsonAsync<JsonElement>(
            new Uri($"/codes/{code}", UriKind.Relative),
            TestContext.Current.CancellationToken);

    private async Task<List<BeerId>> CollectAsync(string name, int count)
    {
        var beers = new List<BeerId>();
        for (var rank = 0; rank < count; rank++)
        {
            beers.Add(await api.AddBeerAsync());
        }

        await api.CollectAsync(name, beers);
        return beers;
    }

    private static async Task<int> CountAsync(HttpClient member)
    {
        var collection = await member.GetFromJsonAsync<JsonElement>(
            new Uri("/me/collection", UriKind.Relative),
            TestContext.Current.CancellationToken);
        return collection.GetProperty("beers").GetArrayLength();
    }

    private static async Task<JsonElement> ScanAsync(HttpClient member, string code)
    {
        using var scanned = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = code, format = "can50" },
            TestContext.Current.CancellationToken);
        scanned.EnsureSuccessStatusCode();
        return await scanned.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
    }
}
