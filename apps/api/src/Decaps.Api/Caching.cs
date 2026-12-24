using Microsoft.Extensions.Primitives;

namespace Decaps.Api;

public static class Caching
{
    private const string NeverKept = "no-store";

    public static IApplicationBuilder UseNoCacheByDefault(this IApplicationBuilder app) => app.Use((context, next) =>
    {
        context.Response.OnStarting(() =>
        {
            if (StringValues.IsNullOrEmpty(context.Response.Headers.CacheControl))
            {
                context.Response.Headers.CacheControl = NeverKept;
            }

            return Task.CompletedTask;
        });
        return next(context);
    });
}
