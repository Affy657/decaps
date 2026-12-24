using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Members;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Decaps.Api.IntegrationTests;

public sealed class HealthEndpointTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const string UnreachableDatabase = "Host=localhost;Port=1;Database=decaps;Username=decaps";

    [Fact]
    public async Task Gives_the_version_of_the_release()
    {
        var (status, body) = await ReadAsync(api.CreateClient(), "/health");

        status.Should().Be(HttpStatusCode.OK);
        body.Should().Be($$"""{"status":"healthy","version":"{{ReleasedVersion()}}"}""");
    }

    [Fact]
    public async Task Stays_healthy_without_touching_the_database()
    {
        await using var factory = StartWithoutDatabase();

        var (status, _) = await ReadAsync(factory.CreateClient(), "/health");

        status.Should().Be(HttpStatusCode.OK);
    }

    [Theory]
    [InlineData("/health", HttpStatusCode.OK)]
    [InlineData("/health/ready", HttpStatusCode.ServiceUnavailable)]
    public async Task Answers_a_signed_in_member_the_same_without_the_database(string path, HttpStatusCode expected)
    {
        await using var factory = StartWithoutDatabase();
        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("Cookie", $"{SessionAuthenticationHandler.CookieName}=any");

        var (status, _) = await ReadAsync(client, path);

        status.Should().Be(expected);
    }

    [Fact]
    public async Task Is_ready_once_the_database_answers()
    {
        var (status, body) = await ReadAsync(api.CreateClient(), "/health/ready");

        status.Should().Be(HttpStatusCode.OK);
        body.Should().Be($$"""{"status":"healthy","version":"{{ReleasedVersion()}}"}""");
    }

    [Fact]
    public async Task Is_ready_again_after_the_database_fell_asleep()
    {
        await ReadAsync(api.CreateClient(), "/health/ready");
        await api.CloseConnectionsAsync();

        var (status, _) = await ReadAsync(api.CreateClient(), "/health/ready");

        status.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Is_not_ready_without_its_database_and_says_so_quickly()
    {
        await using var factory = StartWithoutDatabase();
        using var client = factory.CreateClient();
        client.Timeout = TimeSpan.FromSeconds(10);

        var (status, body) = await ReadAsync(client, "/health/ready");

        status.Should().Be(HttpStatusCode.ServiceUnavailable);
        body.Should().Be($$"""{"status":"unhealthy","version":"{{ReleasedVersion()}}"}""");
    }

    private static WebApplicationFactory<Program> StartWithoutDatabase() =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(host =>
            host.UseSetting("ConnectionStrings:Decaps", UnreachableDatabase));

    private static string ReleasedVersion()
    {
        using var manifest = JsonDocument.Parse(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "package.json")));
        return manifest.RootElement.GetProperty("version").GetString()!;
    }

    private static async Task<(HttpStatusCode Status, string Body)> ReadAsync(HttpClient client, string path)
    {
        using var response = await client.GetAsync(new Uri(path, UriKind.Relative), TestContext.Current.CancellationToken);
        return (response.StatusCode, await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken));
    }
}
