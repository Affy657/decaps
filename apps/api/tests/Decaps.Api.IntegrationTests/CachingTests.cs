using System.Net;
using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class CachingTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Theory]
    [InlineData("/codes/04006381333931")]
    [InlineData("/nowhere")]
    public async Task Never_lets_a_missing_answer_be_kept(string path)
    {
        using var client = await api.CreateMemberClientAsync();

        using var response = await client.GetAsync(path, TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        response.Headers.CacheControl!.ToString().Should().Be("no-store");
    }

    [Fact]
    public async Task Never_lets_a_refusal_be_kept()
    {
        using var client = api.CreateClient();

        using var response = await client.GetAsync("/api/nowhere", TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        response.Headers.CacheControl!.ToString().Should().Be("no-store");
    }

    [Fact]
    public async Task Leaves_a_route_free_to_choose()
    {
        using var client = api.CreateClient();

        using var response = await client.GetAsync("/health", TestContext.Current.CancellationToken);

        response.Headers.CacheControl!.ToString().Should().Be("no-store, no-cache");
    }
}
