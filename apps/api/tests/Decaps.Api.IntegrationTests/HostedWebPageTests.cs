using System.Net;
using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Infrastructure.Web;

namespace Decaps.Api.IntegrationTests;

public sealed class HostedWebPageTests
{
    private static readonly Uri App = new("https://example.com");

    [Fact]
    public async Task Reads_the_page_that_the_hosting_serves_today()
    {
        using var hosting = new FakeHosting();
        using var http = new HttpClient(hosting) { BaseAddress = App };

        var page = await new HostedWebPage(http).ReadAsync(TestContext.Current.CancellationToken);

        page.Should().Be(new WebPage(App, "<title>/index.html</title>"));
    }

    [Fact]
    public async Task Fails_loudly_without_the_address_of_the_app()
    {
        using var http = new HttpClient();

        var read = () => new HostedWebPage(http).ReadAsync(TestContext.Current.CancellationToken);

        await read.Should().ThrowAsync<InvalidOperationException>();
    }

    private sealed class FakeHosting : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken) =>
            Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent($"<title>{request.RequestUri?.AbsolutePath}</title>"),
            });
    }
}
