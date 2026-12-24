using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class SeedCommandTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Loads_a_catalog_folder_and_says_how_much_it_read()
    {
        var (exitCode, output, error) = await RunAsync("catalogue");

        exitCode.Should().Be(0, error);
        output.Should().MatchRegex(@"^[1-9]\d* beers, [1-9]\d* codes\s*$");
    }

    [Fact]
    public async Task Refuses_the_invented_beers_unless_told_that_this_is_development()
    {
        var (exitCode, _, error) = await RunAsync("catalogue", environment: null);

        exitCode.Should().NotBe(0);
        error.Should().Contain("Invented beer refused in production");
    }

    [Fact]
    public async Task Leaves_the_schema_of_production_to_the_deployment()
    {
        await database.MigrateAsync("BeerStyleCodes");

        await RunAsync("catalogue", environment: null);

        (await database.PendingMigrationsAsync()).Should().NotBeEmpty();
        await database.MigrateAsync();
    }

    [Fact]
    public async Task Fails_when_the_folder_does_not_exist()
    {
        var (exitCode, _, error) = await RunAsync("nowhere");

        exitCode.Should().NotBe(0);
        error.Should().Contain(nameof(DirectoryNotFoundException));
    }

    private Task<(int ExitCode, string Output, string Error)> RunAsync(
        string catalogFolder,
        string? environment = "Development") =>
        CommandLine.RunAsync(
            "Decaps.Seed",
            Path.Combine(AppContext.BaseDirectory, catalogFolder),
            database.ConnectionString,
            environment);
}
