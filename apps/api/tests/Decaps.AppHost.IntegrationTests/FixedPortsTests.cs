using System.Net;
using System.Net.Sockets;
using Aspire.Hosting.Testing;
using AwesomeAssertions;

namespace Decaps.AppHost.IntegrationTests;

public sealed class FixedPortsTests
{
    [Fact]
    public void Names_the_part_whose_port_is_taken()
    {
        using var other = new TcpListener(IPAddress.Loopback, 0);
        other.Start();
        var port = ((IPEndPoint)other.LocalEndpoint).Port;

        var problem = FixedPorts.FindProblem(new Dictionary<string, int> { ["postgres"] = port });

        problem.Should().Contain($"{port} (postgres)").And.Contain("pnpm dev --isolated");
    }

    [Fact]
    public void Says_nothing_when_every_port_is_free()
    {
        var other = new TcpListener(IPAddress.Loopback, 0);
        other.Start();
        var port = ((IPEndPoint)other.LocalEndpoint).Port;
        other.Dispose();

        FixedPorts.FindProblem(new Dictionary<string, int> { ["postgres"] = port }).Should().BeNull();
    }

    [Fact]
    public async Task A_taken_port_stops_the_start_with_its_name()
    {
        using var other = HoldDatabasePort();

        var start = () => DistributedApplicationTestingBuilder.CreateAsync<Projects.Decaps_AppHost>(
            ["--DcpPublisher:RandomizePorts=false"],
            TestContext.Current.CancellationToken);

        (await start.Should().ThrowAsync<InvalidOperationException>()).WithMessage("*5433 (postgres)*");
    }

    private static TcpListener HoldDatabasePort()
    {
        var other = new TcpListener(IPAddress.Loopback, 5433);
        try
        {
            other.Start();
        }
        catch (SocketException alreadyHeld) when (alreadyHeld.SocketErrorCode == SocketError.AddressAlreadyInUse)
        {
            other.Stop();
        }

        return other;
    }
}
