using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class CodesEndpointTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Returns_the_beer_of_a_known_code()
    {
        var response = await GetAsync($"/codes/{PostgresApiFixture.KnownCode}");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var beer = await ReadBeerAsync(response);
        beer!.Name.Should().Be("La Factice Blonde");
        beer.Color.Should().Be(BeerColor.Blonde);
        beer.Style.Should().Be(BeerStyle.Abbey);
    }

    [Fact]
    public async Task Writes_the_style_as_a_code()
    {
        using var body = await ReadJsonAsync(await GetAsync($"/codes/{PostgresApiFixture.KnownCode}"));

        body.RootElement.GetProperty("style").GetString().Should().Be("abbey");
    }

    [Fact]
    public async Task Returns_the_format_of_the_scanned_code()
    {
        var beer = await ReadBeerAsync(await GetAsync($"/codes/{PostgresApiFixture.CanCode}"));

        beer!.Format.Should().Be(BeerFormat.Can50);
        beer.VolumeCentiliters.Should().Be(50);
    }

    [Fact]
    public async Task Says_when_the_format_of_the_code_is_unknown()
    {
        var beer = await ReadBeerAsync(await GetAsync($"/codes/{PostgresApiFixture.KnownCode}"));

        beer!.Format.Should().BeNull();
        beer.VolumeCentiliters.Should().BeNull();
    }

    [Fact]
    public async Task Serves_the_same_route_under_the_api_prefix()
    {
        var response = await GetAsync($"/api/codes/{PostgresApiFixture.KnownCode}");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Theory]
    [InlineData("02000000009902")]
    [InlineData(PostgresApiFixture.PackCode)]
    public async Task Answers_not_found_for_a_code_that_is_not_the_one_of_a_beer(string code)
    {
        var response = await GetAsync($"/codes/{code}");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await ReadErrorCodeAsync(response)).Should().Be("unknownGtin");
    }

    [Fact]
    public async Task Answers_bad_request_for_an_invalid_code()
    {
        var response = await GetAsync("/codes/not-a-code");

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        response.Content.Headers.ContentType!.MediaType.Should().Be("application/problem+json");
        (await ReadErrorCodeAsync(response)).Should().Be("invalidGtin");
    }

    [Fact]
    public async Task Gives_a_code_to_an_error_without_its_own()
    {
        using var member = await api.CreateMemberClientAsync();
        var response = await member.GetAsync(
            new Uri("/api/nowhere", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await ReadErrorCodeAsync(response)).Should().Be("unexpected");
    }

    [Fact]
    public async Task Survives_a_database_that_fell_asleep()
    {
        await ScanTogetherAsync();
        await api.CloseConnectionsAsync();

        var responses = await ScanTogetherAsync();

        responses.Should().OnlyContain(response => response.StatusCode == HttpStatusCode.OK);
    }

    private static Task<ScannedBeerResponse?> ReadBeerAsync(HttpResponseMessage response) =>
        response.Content.ReadFromJsonAsync<ScannedBeerResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken);

    private static async Task<JsonDocument> ReadJsonAsync(HttpResponseMessage response) =>
        await JsonDocument.ParseAsync(
            await response.Content.ReadAsStreamAsync(TestContext.Current.CancellationToken),
            cancellationToken: TestContext.Current.CancellationToken);

    private static async Task<string?> ReadErrorCodeAsync(HttpResponseMessage response)
    {
        using var body = await ReadJsonAsync(response);
        return body.RootElement.GetProperty("code").GetString();
    }

    private Task<HttpResponseMessage[]> ScanTogetherAsync() =>
        Task.WhenAll(Enumerable.Range(0, 10).Select(_ => GetAsync($"/codes/{PostgresApiFixture.KnownCode}")));

    private Task<HttpResponseMessage> GetAsync(string path) =>
        api.CreateClient().GetAsync(
            new Uri(path, UriKind.Relative),
            TestContext.Current.CancellationToken);
}
