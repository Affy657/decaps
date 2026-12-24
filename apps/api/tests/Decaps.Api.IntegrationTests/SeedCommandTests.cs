using System.Diagnostics;
using AwesomeAssertions;

namespace Decaps.Api.IntegrationTests;

public sealed class SeedCommandTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    private const string TestProject = "../../..";
    private const string SeedProject = "../../src/Decaps.Seed";

    [Fact]
    public async Task Loads_a_catalog_folder_and_says_how_much_it_read()
    {
        var (exitCode, output, error) = await RunAsync(Path.Combine(AppContext.BaseDirectory, "catalogue"));

        exitCode.Should().Be(0, error);
        output.Should().MatchRegex(@"^[1-9]\d* beers, [1-9]\d* codes\s*$");
    }

    [Fact]
    public async Task Refuses_the_invented_beers_unless_told_that_this_is_development()
    {
        var (exitCode, _, error) = await RunAsync(Path.Combine(AppContext.BaseDirectory, "catalogue"), environment: null);

        exitCode.Should().NotBe(0);
        error.Should().Contain("Invented beer refused in production");
    }

    [Fact]
    public async Task Leaves_the_schema_of_production_to_the_deployment()
    {
        await database.MigrateAsync("BeerStyleCodes");

        await RunAsync(Path.Combine(AppContext.BaseDirectory, "catalogue"), environment: null);

        (await database.PendingMigrationsAsync()).Should().NotBeEmpty();
        await database.MigrateAsync();
    }

    [Fact]
    public async Task Fails_when_the_folder_does_not_exist()
    {
        var (exitCode, _, error) = await RunAsync(Path.Combine(AppContext.BaseDirectory, "nowhere"));

        exitCode.Should().NotBe(0);
        error.Should().Contain(nameof(DirectoryNotFoundException));
    }

    private static string CommandPath()
    {
        var testProject = Path.GetFullPath(TestProject, AppContext.BaseDirectory);
        var buildOutput = Path.GetRelativePath(testProject, AppContext.BaseDirectory);
        return Path.GetFullPath(Path.Combine(SeedProject, buildOutput, "Decaps.Seed.dll"), testProject);
    }

    private async Task<(int ExitCode, string Output, string Error)> RunAsync(
        string catalogFolder,
        string? environment = "Development")
    {
        var start = new ProcessStartInfo("dotnet", [CommandPath(), catalogFolder])
        {
            RedirectStandardError = true,
            RedirectStandardOutput = true,
        };
        start.Environment["ConnectionStrings__Decaps"] = database.ConnectionString;
        start.Environment["DOTNET_ENVIRONMENT"] = environment;

        using var process = Process.Start(start) ?? throw new InvalidOperationException("The command did not start.");
        var output = process.StandardOutput.ReadToEndAsync(TestContext.Current.CancellationToken);
        var error = process.StandardError.ReadToEndAsync(TestContext.Current.CancellationToken);
        await process.WaitForExitAsync(TestContext.Current.CancellationToken);
        return (process.ExitCode, await output, await error);
    }
}
