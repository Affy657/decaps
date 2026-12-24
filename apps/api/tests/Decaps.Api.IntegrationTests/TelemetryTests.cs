using AwesomeAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using OpenTelemetry.Logs;
using OpenTelemetry.Trace;

namespace Decaps.Api.IntegrationTests;

public sealed class TelemetryTests
{
    private const string Collector = "http://localhost:4317";

    [Fact]
    public void Collects_nothing_without_a_collector()
    {
        using var factory = Start(collector: string.Empty);

        factory.Services.GetService<TracerProvider>().Should().BeNull();
        factory.Services.GetService<LoggerProvider>().Should().BeNull();
    }

    [Fact]
    public void Collects_requests_and_logs_for_a_collector()
    {
        using var factory = Start(Collector);

        factory.Services.GetService<TracerProvider>().Should().NotBeNull();
        factory.Services.GetService<LoggerProvider>().Should().NotBeNull();
    }

    [Theory]
    [InlineData("/health", false)]
    [InlineData("/codes/02000000000015", true)]
    public void Leaves_the_health_checks_out(string path, bool traced)
    {
        var context = new DefaultHttpContext { Request = { Path = path } };

        Telemetry.IsTraced(context).Should().Be(traced);
    }

    private static WebApplicationFactory<Program> Start(string collector) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(host => host
            .UseSetting("ConnectionStrings:Decaps", "Host=localhost")
            .UseSetting(Telemetry.CollectorSetting, collector));
}
