using Sentry;
using Sentry.Extensions.Logging;

namespace Decaps.Api;

public static class ErrorTracking
{
    public const string AddressSetting = "Sentry:Dsn";

    private const string OwnLogs = "Decaps.";

    public static IWebHostBuilder TrackErrors(this IWebHostBuilder host, IConfiguration configuration)
    {
        if (string.IsNullOrWhiteSpace(configuration[AddressSetting]))
        {
            return host;
        }

        return host.UseSentry(sentry =>
        {
            sentry.Release = $"decaps-api@{ApiVersion.Current}";
            sentry.AddLogEntryFilter((category, _, _, _) => !category.StartsWith(OwnLogs, StringComparison.Ordinal));
            sentry.AutoSessionTracking = false;
            sentry.FlushOnCompletedRequest = true;
            sentry.DisableSentryHttpMessageHandler = true;
            sentry.SetBeforeSend(WithoutPersonalData);
        });
    }

    private static SentryEvent WithoutPersonalData(SentryEvent report)
    {
        report.User = new SentryUser();
        report.Request.Cookies = null;
        report.Request.Data = null;
        report.Request.QueryString = null;
        report.Request.Url = null;
        report.Request.Headers.Clear();
        return report;
    }
}
