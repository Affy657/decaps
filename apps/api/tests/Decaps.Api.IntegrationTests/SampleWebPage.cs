using Decaps.Application.Friends;

namespace Decaps.Api.IntegrationTests;

internal sealed class SampleWebPage : IWebPage
{
    public const string Html =
        """<!doctype html><html lang="fr"><head><title>Décaps'</title></head><body><div id="root"></div></body></html>""";

    public Task<WebPage> ReadAsync(CancellationToken cancellationToken) =>
        Task.FromResult(new WebPage(new Uri("http://localhost:5183"), Html));
}
