using System.Net;
using System.Text.Json;
using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class ApiAnswerTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Gives_a_code_to_an_error_without_its_own()
    {
        using var member = await api.CreateMemberClientAsync();
        using var response = await GetAsync(member, "/api/nowhere");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        using var body = await JsonDocument.ParseAsync(
            await response.Content.ReadAsStreamAsync(TestContext.Current.CancellationToken),
            cancellationToken: TestContext.Current.CancellationToken);
        body.RootElement.GetProperty("code").GetString().Should().Be("unexpected");
    }

    [Fact]
    public async Task Survives_a_database_that_fell_asleep()
    {
        using var member = await api.CreateMemberClientAsync();
        await ReadTogetherAsync(member);
        await api.CloseConnectionsAsync();

        var responses = await ReadTogetherAsync(member);

        responses.Should().OnlyContain(response => response.StatusCode == HttpStatusCode.OK);
    }

    private static Task<HttpResponseMessage[]> ReadTogetherAsync(HttpClient member) =>
        Task.WhenAll(Enumerable.Range(0, 10).Select(_ => GetAsync(member, "/beers?search=factice")));

    private static Task<HttpResponseMessage> GetAsync(HttpClient member, string path) =>
        member.GetAsync(new Uri(path, UriKind.Relative), TestContext.Current.CancellationToken);
}
