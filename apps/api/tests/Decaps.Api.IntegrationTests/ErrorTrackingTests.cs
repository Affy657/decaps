using System.Net;
using AwesomeAssertions;
using Decaps.Api.Members;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Sentry;

namespace Decaps.Api.IntegrationTests;

public sealed partial class ErrorTrackingTests
{
    private const string UnreachableDatabase = "Host=127.0.0.1;Port=1";
    private const string Secret = "private-value";

    [Fact]
    public async Task Tracks_nothing_without_an_address_to_send_to()
    {
        await using var factory = Start(dsn: string.Empty);

        factory.Services.GetService<IHub>().Should().BeNull();
    }

    [Fact]
    public async Task Reports_a_request_that_fails_with_the_version_and_nothing_personal()
    {
        await using var receiver = await ErrorReceiver.StartAsync();
        await using var factory = Start(receiver.Dsn);
        using var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("Cookie", $"{SessionCookie.Name}={Secret}");
        client.DefaultRequestHeaders.Add("X-Forwarded-For", Secret);

        var response = await client.GetAsync(
            new Uri($"/api/me?name={Secret}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.InternalServerError);
        receiver.Next().Should().Contain("NpgsqlException")
            .And.Contain("GET /me")
            .And.Contain("\"release\":\"decaps-api@")
            .And.NotContain(Secret);
    }

    [Fact]
    public async Task Leaves_the_name_of_a_member_out_of_a_report()
    {
        await using var receiver = await ErrorReceiver.StartAsync();
        await using var factory = Start(receiver.Dsn);
        using var client = factory.CreateClient();

        await client.GetAsync(
            new Uri("/api/profiles/PrivateLucas", UriKind.Relative),
            TestContext.Current.CancellationToken);

        receiver.Next().Should().Contain("NpgsqlException").And.NotContain("PrivateLucas");
    }

    [Fact]
    public async Task Reports_what_the_code_logs_as_an_error_and_leaves_the_logs_of_the_framework()
    {
        await using var receiver = await ErrorReceiver.StartAsync();
        await using var factory = Start(receiver.Dsn);
        var logs = factory.Services.GetRequiredService<ILoggerFactory>();

        ReportFailure(logs.CreateLogger("Microsoft.EntityFrameworkCore"), "The framework complains.");
        ReportFailure(logs.CreateLogger("Decaps.Infrastructure"), "No email leaves.");

        receiver.Next().Should().Contain("No email leaves.").And.NotContain("The framework complains.");
    }

    [Fact]
    public async Task Reports_a_command_that_fails()
    {
        await using var receiver = await ErrorReceiver.StartAsync();

        var (exitCode, _, _) = await CommandLine.RunAsync(
            "Decaps.Api",
            ["migrate"],
            UnreachableDatabase,
            errorTracking: receiver.Dsn);

        exitCode.Should().NotBe(0);
        receiver.Next().Should().Contain("NpgsqlException");
    }

    [LoggerMessage(LogLevel.Error, "{Failure}")]
    private static partial void ReportFailure(ILogger logger, string failure);

    private static WebApplicationFactory<Program> Start(string dsn) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(host => host
            .UseSetting("ConnectionStrings:Decaps", UnreachableDatabase)
            .UseSetting(ErrorTracking.AddressSetting, dsn));
}
