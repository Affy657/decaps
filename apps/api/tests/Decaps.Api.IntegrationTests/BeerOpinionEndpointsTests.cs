using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;

namespace Decaps.Api.IntegrationTests;

public sealed class BeerOpinionEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly string BeerPath = $"/me/collection/{PostgresApiFixture.Blonde.Value}";

    private HttpClient _adrien = new();

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Starts_without_an_opinion()
    {
        (await ReadBeerAsync()).Should().Match<OwnedBeerResponse>(beer => beer.Rating == null && !beer.Liked);
    }

    [Fact]
    public async Task Keeps_the_last_rating_until_it_is_removed()
    {
        await SendAsync(HttpMethod.Put, "/rating", new { rating = 4 });
        await SendAsync(HttpMethod.Put, "/rating", new { rating = 3.5 });
        (await ReadBeerAsync()).Rating.Should().Be(3.5m);

        await SendAsync(HttpMethod.Delete, "/rating");
        (await ReadBeerAsync()).Rating.Should().BeNull();
    }

    [Fact]
    public async Task Keeps_the_heart_until_it_is_removed()
    {
        await SendAsync(HttpMethod.Put, "/like");
        await SendAsync(HttpMethod.Put, "/like");
        (await ReadBeerAsync()).Liked.Should().BeTrue();

        await SendAsync(HttpMethod.Delete, "/like");
        (await ReadBeerAsync()).Liked.Should().BeFalse();
    }

    [Fact]
    public async Task Keeps_the_last_taste_until_it_is_removed()
    {
        await SendAsync(HttpMethod.Put, "/taste", new { bitter = 4, sweet = 1 });
        await SendAsync(HttpMethod.Put, "/taste", new { bitter = 3, roasted = 5 });
        (await ReadBeerAsync()).Taste.Should().Be(new TasteResponse(Bitter: 3, Sweet: null, Sour: null, Fruity: null, Roasted: 5));

        await SendAsync(HttpMethod.Put, "/taste", new { });
        (await ReadBeerAsync()).Taste.Should().Be(new TasteResponse(Bitter: null, Sweet: null, Sour: null, Fruity: null, Roasted: null));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(6)]
    public async Task Refuses_a_taste_with_a_level_that_the_scale_cannot_show(int level)
    {
        await SendAsync(HttpMethod.Put, "/taste", new { bitter = 3, sour = level }, HttpStatusCode.BadRequest);

        (await ReadBeerAsync()).Taste.Bitter.Should().BeNull();
    }

    [Fact]
    public async Task Shows_the_opinion_when_the_beer_is_scanned_again()
    {
        await SendAsync(HttpMethod.Put, "/rating", new { rating = 5 });
        await SendAsync(HttpMethod.Put, "/like");

        using var response = await _adrien.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = PostgresApiFixture.CanCode, format = (string?)null },
            TestContext.Current.CancellationToken);

        var beer = (await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken)).GetProperty("beer");
        beer.GetProperty("rating").GetDecimal().Should().Be(5);
        beer.GetProperty("liked").GetBoolean().Should().BeTrue();
    }

    [Fact]
    public async Task Earns_no_experience()
    {
        var before = (await ReadAsync()).Progress;

        await SendAsync(HttpMethod.Put, "/rating", new { rating = 5 });
        await SendAsync(HttpMethod.Put, "/like");
        await SendAsync(HttpMethod.Put, "/taste", new { bitter = 4 });

        (await ReadAsync()).Progress.Should().Be(before);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(3.7)]
    [InlineData(6)]
    public async Task Refuses_a_rating_that_the_stars_cannot_show(double rating)
    {
        await SendAsync(HttpMethod.Put, "/rating", new { rating }, HttpStatusCode.BadRequest);

        (await ReadBeerAsync()).Rating.Should().BeNull();
    }

    private async Task SendAsync(
        HttpMethod method,
        string path,
        object? body = null,
        HttpStatusCode expected = HttpStatusCode.NoContent)
    {
        using var request = new HttpRequestMessage(method, BeerPath + path);
        request.Content = body is null ? null : JsonContent.Create(body);
        using var response = await _adrien.SendAsync(request, TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(expected);
    }

    private async Task<OwnedBeerResponse> ReadBeerAsync() => (await ReadAsync()).Beers.Should().ContainSingle().Subject;

    private async Task<CollectionResponse> ReadAsync() =>
        (await _adrien.GetFromJsonAsync<CollectionResponse>(
            new Uri("/me/collection", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;
}
