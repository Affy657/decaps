using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class StartupTests
{
    [Fact]
    public async Task Refuses_to_start_without_a_database_and_the_secrets_of_the_sign_in()
    {
        var (exitCode, _, error) = await CommandLine.RunAsync(
            "Decaps.Api",
            "--urls=http://127.0.0.1:0",
            connectionString: string.Empty);

        exitCode.Should().NotBe(0);
        error.Should().Contain("ConnectionStrings:Decaps is missing")
            .And.Contain("Auth:EmailHashKey is missing")
            .And.Contain("Email:ResendApiKey is missing");
    }
}
