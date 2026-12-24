using OpenTelemetry.Logs;
using OpenTelemetry.Trace;

namespace Decaps.Api;

public static class Telemetry
{
    public const string CollectorSetting = "OTEL_EXPORTER_OTLP_ENDPOINT";

    private const string DatabaseSource = "Npgsql";

    public static IServiceCollection AddTelemetry(this IServiceCollection services, IConfiguration configuration)
    {
        if (string.IsNullOrWhiteSpace(configuration[CollectorSetting]))
        {
            return services;
        }

        services.AddOpenTelemetry()
            .WithTracing(tracing => tracing
                .AddAspNetCoreInstrumentation(requests => requests.Filter = IsTraced)
                .AddSource(DatabaseSource)
                .AddOtlpExporter())
            .WithLogging(logs => logs.AddOtlpExporter(), records => records.IncludeFormattedMessage = true);

        return services;
    }

    public static bool IsTraced(HttpContext context) => !context.Request.Path.StartsWithSegments("/health");
}
