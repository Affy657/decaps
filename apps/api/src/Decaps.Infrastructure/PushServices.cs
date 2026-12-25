using Decaps.Application.Notifications;
using Decaps.Infrastructure.Notifications;
using Decaps.Infrastructure.Persistence;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Infrastructure;

public static class PushServices
{
    private static readonly TimeSpan AnswerTimeout = TimeSpan.FromSeconds(5);

    public static IServiceCollection AddPush(this IServiceCollection services)
    {
        services.AddHttpClient<IPushSender, WebPushSender>(http => http.Timeout = AnswerTimeout)
            .RemoveAllLoggers();
        return services
            .AddSingleton<DerivedPushKey>()
            .AddSingleton<IPushKey>(provider => provider.GetRequiredService<DerivedPushKey>())
            .AddScoped<IApprovedAdditions, EfApprovedAdditions>()
            .AddScoped<IDeviceStore, EfDeviceStore>();
    }
}
