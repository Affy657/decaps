using Decaps.Application.Friends;

namespace Decaps.Infrastructure.Web;

public sealed class HostedWebPage(HttpClient http) : IWebPage
{
    public async Task<WebPage> ReadAsync(CancellationToken cancellationToken)
    {
        var app = http.BaseAddress ?? throw new InvalidOperationException("The address of the app is missing.");
        return new WebPage(app, await http.GetStringAsync(new Uri(app, "/index.html"), cancellationToken));
    }
}
