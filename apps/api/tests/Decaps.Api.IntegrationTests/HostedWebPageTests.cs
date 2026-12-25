using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Infrastructure.Web;

namespace Decaps.Api.IntegrationTests;

public sealed class HostedWebPageTests
{
    private static readonly Uri App = new("https://example.com");

    [Fact]
    public async Task Reads_the_page_that_the_hosting_serves_today()
    {
        using var hosting = new FakeHosting([]);
        using var http = new HttpClient(hosting) { BaseAddress = App };

        var page = await new HostedWebPage(http).ReadAsync(TestContext.Current.CancellationToken);

        page.Address.Should().Be(App);
        page.Html.Should().Be("<title>/index.html</title>");
    }

    [Fact]
    public async Task Keeps_every_protection_that_the_site_sends()
    {
        var protections = ReadSiteHeaders();
        using var hosting = new FakeHosting(protections);
        using var http = new HttpClient(hosting) { BaseAddress = App };

        var page = await new HostedWebPage(http).ReadAsync(TestContext.Current.CancellationToken);

        page.Protections.Should().NotBeEmpty().And.BeEquivalentTo(protections);
    }

    [Fact]
    public async Task Refuses_the_page_of_an_error()
    {
        using var hosting = new FakeHosting([], HttpStatusCode.BadGateway);
        using var http = new HttpClient(hosting) { BaseAddress = App };

        var read = () => new HostedWebPage(http).ReadAsync(TestContext.Current.CancellationToken);

        await read.Should().ThrowAsync<HttpRequestException>();
    }

    [Fact]
    public async Task Fails_loudly_without_the_address_of_the_app()
    {
        using var http = new HttpClient();

        var read = () => new HostedWebPage(http).ReadAsync(TestContext.Current.CancellationToken);

        await read.Should().ThrowAsync<InvalidOperationException>();
    }

    private static Dictionary<string, string> ReadSiteHeaders()
    {
        using var hosting = JsonDocument.Parse(
            File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "firebase-hosting.json")));
        return hosting.RootElement.GetProperty("headers").EnumerateArray()
            .Single(rule => rule.GetProperty("glob").GetString() == "**")
            .GetProperty("headers")
            .EnumerateObject()
            .ToDictionary(header => header.Name, header => header.Value.ToString());
    }

    private sealed class FakeHosting(
        Dictionary<string, string> protections,
        HttpStatusCode status = HttpStatusCode.OK) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            var response = new HttpResponseMessage(status)
            {
                Content = new StringContent($"<title>{request.RequestUri?.AbsolutePath}</title>"),
            };
            response.Headers.Add("Cache-Control", "no-cache");
            foreach (var (name, value) in protections)
            {
                response.Headers.Add(name, value);
            }

            return Task.FromResult(response);
        }
    }
}
