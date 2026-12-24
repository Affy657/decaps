using AwesomeAssertions;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class BeerIdentifierMigrationTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    private const string BeforeTheNeutralIdentifiers = "BeerStyleCodes";
    private const string StoredCode = "02000000000039";

    [Fact]
    public async Task Gives_a_beer_already_stored_the_identifier_that_the_loader_computes()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        var migrator = context.Database.GetService<IMigrator>();
        await migrator.MigrateAsync(BeforeTheNeutralIdentifiers, TestContext.Current.CancellationToken);
        await context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO beers (id, name, brand, variant, color, default_container, label_color, cap_color)
            VALUES ('la-factice-blonde', 'La Factice Blonde', 'La Factice', 'Blonde', 'Blonde', 'Bottle33', '#f4e7c8', '#5a1520');
            INSERT INTO beer_codes (gtin, beer_id) VALUES ({StoredCode}, 'la-factice-blonde');
            """,
            TestContext.Current.CancellationToken);

        await migrator.MigrateAsync(cancellationToken: TestContext.Current.CancellationToken);

        var identifiers = await context.Database
            .SqlQuery<Guid>(
                $"""
                SELECT beers.id AS "Value" FROM beers
                JOIN beer_codes ON beer_codes.beer_id = beers.id
                WHERE beer_codes.gtin = {StoredCode}
                """)
            .ToListAsync(TestContext.Current.CancellationToken);
        identifiers.Should().Equal(new Guid("79948386-c6d0-84de-a72b-813b0bf9e233"));
    }
}
