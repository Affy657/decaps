using AwesomeAssertions;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Decaps.Api.IntegrationTests;

public sealed class MigrateCommandTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Brings_an_empty_database_up_to_date_then_stops()
    {
        var emptyDatabase = ConnectionTo("just_created");

        var (exitCode, _, error) = await CommandLine.RunAsync("Decaps.Api", ["migrate"], emptyDatabase);

        exitCode.Should().Be(0, error);
        await using var context = new DecapsDbContext(new DbContextOptionsBuilder<DecapsDbContext>()
            .UseNpgsql(emptyDatabase)
            .UseSnakeCaseNamingConvention()
            .Options);
        var pending = await context.Database.GetPendingMigrationsAsync(TestContext.Current.CancellationToken);
        pending.Should().BeEmpty();
    }

    [Fact]
    public async Task Fails_when_the_database_does_not_answer()
    {
        var unreachable = new NpgsqlConnectionStringBuilder(database.ConnectionString) { Port = 1 };

        var (exitCode, _, _) = await CommandLine.RunAsync("Decaps.Api", ["migrate"], unreachable.ConnectionString);

        exitCode.Should().NotBe(0);
    }

    private string ConnectionTo(string name) =>
        new NpgsqlConnectionStringBuilder(database.ConnectionString) { Database = name }.ConnectionString;
}
