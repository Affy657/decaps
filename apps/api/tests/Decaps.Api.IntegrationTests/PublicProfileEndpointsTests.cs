using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Routing;
using Microsoft.AspNetCore.Routing.Patterns;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class PublicProfileEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];

    [Fact]
    public async Task Shows_a_visitor_the_name_and_the_figures_of_a_member()
    {
        using var member = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: $"Éluc{_suffix}");

        var profile = await ReadAsync<PublicProfileResponse>($"/profiles/eluc{_suffix}", HttpStatusCode.OK);

        profile.Should().Be(new PublicProfileResponse($"Éluc{_suffix}", BadgeColor.Amber, Tier: null, BeerCount: 1, FormatCount: 1));
    }

    [Theory]
    [InlineData("nobody")]
    [InlineData("no%20body")]
    public async Task Says_when_nobody_has_this_name(string username)
    {
        var problem = await ReadAsync<ApiProblem>($"/profiles/{username}", HttpStatusCode.NotFound);

        problem.Code.Should().Be(ErrorCode.UnknownMember);
    }

    [Fact]
    public async Task Presents_the_member_to_the_conversation_where_the_link_is_sent()
    {
        using var member = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: $"Lucas{_suffix}");

        var (status, type, html) = await OpenAsync($"/Lucas{_suffix}");

        status.Should().Be(HttpStatusCode.OK);
        type.Should().Be("text/html; charset=utf-8");
        html.Should().Contain($"<title>La collection de Lucas{_suffix}</title>")
            .And.Contain($"<meta property=\"og:title\" content=\"La collection de Lucas{_suffix}\" />")
            .And.Contain("<meta property=\"og:description\" content=\"1 bière, 1 format. Et toi ?\" />")
            .And.Contain($"<meta property=\"og:url\" content=\"http://localhost:5183/Lucas{_suffix}\" />")
            .And.Contain("<meta property=\"og:image\" content=\"http://localhost:5183/preview.jpg\" />")
            .And.Contain("<meta name=\"robots\" content=\"noindex\" />")
            .And.Contain("<div id=\"root\"></div>");
    }

    [Fact]
    public async Task Speaks_the_language_of_the_member()
    {
        using var member = await api.CreateMemberClientAsync(
            collected: PostgresApiFixture.Blonde,
            name: $"Emma{_suffix}",
            language: MemberLanguage.English);

        var (_, _, html) = await OpenAsync($"/Emma{_suffix}");

        html.Should().Contain($"content=\"Emma{_suffix}&#x27;s collection\"")
            .And.Contain("content=\"1 beer, 1 format. What about you?\"");
    }

    [Fact]
    public async Task Says_who_invites_when_the_link_carries_an_invitation()
    {
        using var member = await api.CreateMemberClientAsync(name: $"Jules{_suffix}");

        var (status, _, html) = await OpenAsync($"/Jules{_suffix}?invitation=secret");

        status.Should().Be(HttpStatusCode.OK);
        html.Should().Contain($"<title>Jules{_suffix} t&#x27;invite sur Décaps&#x27;</title>")
            .And.Contain(
                $"<meta property=\"og:url\" content=\"http://localhost:5183/Jules{_suffix}?invitation=secret\" />");
    }

    [Fact]
    public async Task Presents_the_collection_when_the_invitation_is_empty()
    {
        using var member = await api.CreateMemberClientAsync(name: $"Lina{_suffix}");

        var (_, _, html) = await OpenAsync($"/Lina{_suffix}?invitation=%20");

        html.Should().Contain($"<title>La collection de Lina{_suffix}</title>");
    }

    [Theory]
    [InlineData("nobody")]
    [InlineData("robots.txt")]
    public async Task Opens_the_app_as_it_is_when_nobody_has_this_name(string address)
    {
        var (status, _, html) = await OpenAsync($"/{address}");

        status.Should().Be(HttpStatusCode.NotFound);
        html.Should().Be(SampleWebPage.Html);
    }

    [Fact]
    public async Task Protects_the_page_like_the_rest_of_the_site()
    {
        using var member = await api.CreateMemberClientAsync(name: $"Nora{_suffix}");
        using var client = api.CreateClient();

        foreach (var address in new[] { $"/Nora{_suffix}", "/nobody" })
        {
            using var response = await client.GetAsync(
                new Uri(address, UriKind.Relative),
                TestContext.Current.CancellationToken);

            foreach (var (name, value) in SampleWebPage.Protections)
            {
                response.Headers.GetValues(name).Should().Equal([value], $"{address} sends {name}");
            }
        }
    }

    [Fact]
    public async Task Asks_the_database_nothing_about_a_file_that_the_app_does_not_have()
    {
        using var member = await api.CreateMemberClientAsync(name: "favicon.ico");

        var (status, _, html) = await OpenAsync("/favicon.ico");

        status.Should().Be(HttpStatusCode.NotFound);
        html.Should().Be(SampleWebPage.Html);
    }

    [Fact]
    public async Task Serves_no_page_under_the_address_of_the_api()
    {
        var problem = await ReadAsync<ApiProblem>($"/api/{PostgresApiFixture.KnownMember}", HttpStatusCode.Unauthorized);

        problem.Code.Should().Be(ErrorCode.Unexpected);
    }

    [Fact]
    public void Keeps_the_first_word_of_its_routes_out_of_the_usernames()
    {
        using var scope = api.CreateScope();
        var firstWords = scope.ServiceProvider.GetRequiredService<EndpointDataSource>()
            .Endpoints.OfType<RouteEndpoint>()
            .SelectMany(endpoint => endpoint.RoutePattern.PathSegments.Take(1))
            .Select(segment => segment.Parts[0])
            .OfType<RoutePatternLiteralPart>()
            .Select(word => word.Content)
            .Distinct();

        firstWords.Should().Contain("me").And.OnlyContain(word => IsKept(word));
    }

    private static bool IsKept(string word) =>
        !Username.TryCreate(word, out var username) || username.IsAddressOfTheApp;

    private async Task<T> ReadAsync<T>(string path, HttpStatusCode expected)
    {
        using var visitor = api.CreateClient();
        return await visitor.ReadAsync<T>(path, expected);
    }

    private async Task<(HttpStatusCode Status, string? Type, string Html)> OpenAsync(string path)
    {
        using var client = api.CreateClient();
        using var response = await client.GetAsync(new Uri(path, UriKind.Relative), TestContext.Current.CancellationToken);
        var html = await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);
        return (response.StatusCode, response.Content.Headers.ContentType?.ToString(), html);
    }
}
