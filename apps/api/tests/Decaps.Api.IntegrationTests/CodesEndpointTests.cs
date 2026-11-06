using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class CodesEndpointTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Returns_the_beer_of_a_known_code()
    {
        var response = await api.CreateClient().GetAsync(
            new Uri($"/codes/{PostgresApiFixture.KnownCode}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var beer = await response.Content.ReadFromJsonAsync<ScannedBeerResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        beer!.Name.Should().Be("Leffe Blonde");
        beer.Color.Should().Be(BeerColor.Blonde);
    }

    [Fact]
    public async Task Returns_the_format_of_the_scanned_code()
    {
        var response = await api.CreateClient().GetAsync(
            new Uri($"/codes/{PostgresApiFixture.CanCode}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        var beer = await response.Content.ReadFromJsonAsync<ScannedBeerResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        beer!.Container.Should().Be(BeerContainer.Can50);
        beer.VolumeCentiliters.Should().Be(50);
    }

    [Fact]
    public async Task Falls_back_on_the_default_format_of_the_beer()
    {
        var response = await api.CreateClient().GetAsync(
            new Uri($"/codes/{PostgresApiFixture.KnownCode}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        var beer = await response.Content.ReadFromJsonAsync<ScannedBeerResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        beer!.Container.Should().Be(BeerContainer.Bottle33);
        beer.VolumeCentiliters.Should().BeNull();
    }

    [Fact]
    public async Task Serves_the_same_route_under_the_api_prefix()
    {
        var response = await api.CreateClient().GetAsync(
            new Uri($"/api/codes/{PostgresApiFixture.KnownCode}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Answers_not_found_for_an_unknown_code()
    {
        var response = await api.CreateClient().GetAsync(
            new Uri("/codes/03324020003504", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Answers_bad_request_for_an_invalid_code()
    {
        var response = await api.CreateClient().GetAsync(
            new Uri("/codes/not-a-code", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        response.Content.Headers.ContentType!.MediaType.Should().Be("application/problem+json");
    }

    [Fact]
    public async Task Reports_its_health()
    {
        var response = await api.CreateClient().GetAsync(
            new Uri("/health", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
