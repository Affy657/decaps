using Decaps.Application.Friends;

namespace Decaps.Infrastructure.Web;

public sealed class HostedWebPage(HttpClient http) : IWebPage
{
    private static readonly HashSet<string> ProtectionNames = new(StringComparer.OrdinalIgnoreCase)
    {
        "Content-Security-Policy",
        "Cross-Origin-Opener-Policy",
        "Permissions-Policy",
        "Referrer-Policy",
        "Strict-Transport-Security",
        "X-Content-Type-Options",
        "X-Frame-Options",
    };

    public async Task<WebPage> ReadAsync(CancellationToken cancellationToken)
    {
        var app = http.BaseAddress ?? throw new InvalidOperationException("The address of the app is missing.");
        using var response = await http.GetAsync(new Uri(app, "/index.html"), cancellationToken);
        response.EnsureSuccessStatusCode();
        return new WebPage(
            app,
            await response.Content.ReadAsStringAsync(cancellationToken),
            response.Headers
                .Where(header => ProtectionNames.Contains(header.Key))
                .ToDictionary(header => header.Key, header => string.Join(", ", header.Value)));
    }
}
