using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class StartupTests
{
    [Fact]
    public async Task Refuses_to_start_without_a_database()
    {
        var (exitCode, _, error) = await CommandLine.RunAsync(
            "Decaps.Api",
            "--urls=http://127.0.0.1:0",
            connectionString: string.Empty);

        exitCode.Should().NotBe(0);
        error.Should().Contain("ConnectionStrings:Decaps is missing");
    }
}
