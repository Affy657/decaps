using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class RemovalEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly string BeerPath = $"/me/collection/{PostgresApiFixture.Blonde.Value}";

    private HttpClient _adrien = new();

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync();
        await ScanAsync(PostgresApiFixture.CanCode);
        await ScanAsync(PostgresApiFixture.KnownCode, "bottle33");
        await SendAsync(HttpMethod.Put, "/like");
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Removes_a_beer_with_its_experience_and_gives_everything_back()
    {
        var before = await ReadAsync();

        await SendAsync(HttpMethod.Delete, string.Empty);
        await SendAsync(HttpMethod.Delete, string.Empty);
        var without = await ReadAsync();
        without.Beers.Should().BeEmpty();
        without.Progress.Experience.Should().Be(0);

        await SendAsync(HttpMethod.Post, "/restore");
        await SendAsync(HttpMethod.Post, "/restore");
        (await ReadAsync()).Should().BeEquivalentTo(before);
    }

    [Fact]
    public async Task Removes_a_format_with_its_experience_and_gives_it_back()
    {
        var before = await ReadAsync();

        await SendAsync(HttpMethod.Delete, "/formats/can50");
        var without = await ReadAsync();
        without.Beers.Should().ContainSingle().Which.Formats.Should().ContainSingle()
            .Which.Format.Should().Be(BeerFormat.Bottle33);
        without.Progress.Experience.Should().Be(35);

        await SendAsync(HttpMethod.Post, "/formats/can50/restore");
        (await ReadAsync()).Should().BeEquivalentTo(before);
    }

    [Fact]
    public async Task Starts_again_when_a_removed_beer_is_scanned()
    {
        await SendAsync(HttpMethod.Delete, string.Empty);

        (await ScanAsync(PostgresApiFixture.CanCode)).GetProperty("outcome").GetString().Should().Be("newBeer");

        var beer = (await ReadAsync()).Beers.Should().ContainSingle().Subject;
        beer.Liked.Should().BeFalse();
        beer.Formats.Should().ContainSingle().Which.Format.Should().Be(BeerFormat.Can50);
    }

    [Fact]
    public async Task Starts_again_once_when_the_member_taps_many_times()
    {
        await SendAsync(HttpMethod.Delete, string.Empty);

        var answers = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => ScanAsync(PostgresApiFixture.CanCode)));

        answers.Select(answer => answer.GetProperty("outcome").GetString())
            .Should().ContainSingle(outcome => outcome == "newBeer");
    }

    [Fact]
    public async Task Answers_every_call_that_crosses_a_removal()
    {
        var calls = Enumerable.Range(0, 24).Select(number => (number % 4) switch
        {
            0 => SendAsync(HttpMethod.Delete, string.Empty),
            1 => SendAsync(HttpMethod.Post, "/restore"),
            2 => ReadAsync(),
            _ => ScanAsync(PostgresApiFixture.CanCode),
        });

        await Task.WhenAll(calls);
    }

    [Fact]
    public async Task Refuses_an_opinion_on_a_removed_beer()
    {
        await SendAsync(HttpMethod.Delete, string.Empty);

        await SendAsync(HttpMethod.Delete, "/like", HttpStatusCode.NotFound);

        await SendAsync(HttpMethod.Post, "/restore");
        (await ReadAsync()).Beers.Should().ContainSingle().Which.Liked.Should().BeTrue();
    }

    [Theory]
    [InlineData("DELETE", "/formats/keg500")]
    [InlineData("POST", "/formats/keg500/restore")]
    [InlineData("DELETE", "/formats/bucket")]
    public async Task Says_when_a_format_was_never_there(string method, string path)
    {
        await SendAsync(HttpMethod.Parse(method), path, HttpStatusCode.NotFound);
    }

    private async Task SendAsync(HttpMethod method, string path, HttpStatusCode expected = HttpStatusCode.NoContent)
    {
        using var request = new HttpRequestMessage(method, BeerPath + path);
        using var response = await _adrien.SendAsync(request, TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(expected);
    }

    private async Task<JsonElement> ScanAsync(string gtin, string? format = null)
    {
        using var response = await _adrien.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin, format },
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        return await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
    }

    private async Task<CollectionResponse> ReadAsync() =>
        (await _adrien.GetFromJsonAsync<CollectionResponse>(
            new Uri("/me/collection", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;
}
