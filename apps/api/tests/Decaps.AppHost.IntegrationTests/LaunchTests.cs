using System.Net;
using Aspire.Hosting.ApplicationModel;
using Aspire.Hosting.Testing;
using AwesomeAssertions;

namespace Decaps.AppHost.IntegrationTests;

public sealed class LaunchTests
{
    private static readonly TimeSpan StartupTimeout = TimeSpan.FromMinutes(5);

    [Fact]
    public async Task One_command_serves_the_api_and_its_database_through_the_app()
    {
        using var startup = CancellationTokenSource.CreateLinkedTokenSource(TestContext.Current.CancellationToken);
        startup.CancelAfter(StartupTimeout);
        var builder = await DistributedApplicationTestingBuilder.CreateAsync<Projects.Decaps_AppHost>(startup.Token);
        LeaveTheWorkstationDataAlone(builder);
        await using var app = await builder.BuildAsync(startup.Token);
        await app.StartAsync(startup.Token);

        await app.ResourceNotifications.WaitForResourceHealthyAsync("web", startup.Token);
        using var web = app.CreateHttpClient("web");
        using var response = await web.GetAsync(new Uri("/api/health/ready", UriKind.Relative), startup.Token);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    private static void LeaveTheWorkstationDataAlone(IDistributedApplicationTestingBuilder builder)
    {
        foreach (var resource in builder.Resources)
        {
            foreach (var volume in resource.Annotations.OfType<ContainerMountAnnotation>().ToList())
            {
                resource.Annotations.Remove(volume);
            }
        }
    }
}
