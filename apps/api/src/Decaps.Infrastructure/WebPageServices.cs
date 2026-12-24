using Decaps.Application.Friends;
using Decaps.Infrastructure.Web;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure;

public static class WebPageServices
{
    private const string Section = "App";

    private static readonly TimeSpan AnswerTimeout = TimeSpan.FromSeconds(10);

    public static IServiceCollection AddWebPage(this IServiceCollection services)
    {
        services.AddOptions<WebPageOptions>()
            .Configure<IConfiguration>((options, configuration) => configuration.GetSection(Section).Bind(options));
        services.AddHttpClient<IWebPage, HostedWebPage>((provider, http) =>
        {
            http.BaseAddress = provider.GetRequiredService<IOptions<WebPageOptions>>().Value.PublicUrl;
            http.Timeout = AnswerTimeout;
        });
        return services;
    }

    public static IServiceCollection RequireWebPageOnStart(this IServiceCollection services)
    {
        services.AddOptions<WebPageOptions>()
            .Validate(
                options => options.PublicUrl is { IsAbsoluteUri: true },
                $"{Section}:{nameof(WebPageOptions.PublicUrl)} is missing.")
            .ValidateOnStart();
        return services;
    }
}
