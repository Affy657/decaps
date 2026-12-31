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

    [Theory]
    [InlineData("fetch")]
    [InlineData("publish")]
    public async Task Asks_where_the_photos_are_before_a_batch(string command)
    {
        var (exitCode, _, error) = await CommandLine.RunAsync("Decaps.Seed", [command, "nowhere"], database.ConnectionString);

        exitCode.Should().NotBe(0);
        error.Should().Contain("Photos:Bucket is missing");
    }

    [Fact]
    public async Task Asks_for_the_key_that_signs_the_notifications_before_a_batch()
    {
        var (exitCode, _, error) = await RunBatchAsync("publish", "nowhere", emailHashKey: null);

        exitCode.Should().NotBe(0);
        error.Should().Contain("Auth:EmailHashKey is missing");
    }

    [Theory]
    [InlineData("publish", "data/my", "batch")]
    [InlineData("fetch", "data/my", "batch")]
    public async Task Refuses_an_order_that_it_does_not_understand(params string[] arguments)
    {
        var (exitCode, _, error) = await CommandLine.RunAsync("Decaps.Seed", arguments, database.ConnectionString);

        exitCode.Should().NotBe(0);
        error.Should().Contain("Expected <folder>, fetch <folder> or publish <folder>");
    }

    [Fact]
    public async Task Fetches_the_queue_then_publishes_the_batch()
    {
        var folder = Directory.CreateTempSubdirectory("decaps-batch-").FullName;
        await File.WriteAllTextAsync(
            Path.Combine(folder, "publication.json"),
            """{"breweries":[],"beers":[],"infos":[],"codes":[],"photos":[],"logos":[],"duplicates":[],"approved":[],"rejected":[],"retakes":[]}""",
            TestContext.Current.CancellationToken);

        var fetched = await RunBatchAsync("fetch", folder);
        var published = await RunBatchAsync("publish", folder);

        fetched.Output.Should().StartWith("0 additions to check", fetched.Error);
        published.Output.Should().StartWith("0 breweries saved, 0 beers completed", published.Error);
        File.Exists(Path.Combine(folder, "queue.json")).Should().BeTrue();
        Directory.Delete(folder, recursive: true);
    }

    private Task<(int ExitCode, string Output, string Error)> RunBatchAsync(
        string command,
        string folder,
        string? emailHashKey = "development-email-hash-key") =>
        CommandLine.RunAsync(
            "Decaps.Seed",
            [command, folder],
            database.ConnectionString,
            photoBucket: "decaps-member-photos",
            emailHashKey: emailHashKey);

    private Task<(int ExitCode, string Output, string Error)> RunAsync(
        string catalogFolder,
        string? environment = "Development") =>
        CommandLine.RunAsync(
            "Decaps.Seed",
            [Path.Combine(AppContext.BaseDirectory, catalogFolder)],
            database.ConnectionString,
            environment);
}
