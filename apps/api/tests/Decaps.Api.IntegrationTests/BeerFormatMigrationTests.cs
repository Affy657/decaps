using AwesomeAssertions;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class BeerFormatMigrationTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    private const string BeforeTheFormats = "NeutralBeerIdentifiers";

    [Theory]
    [InlineData("02000000000039", "Can50", BeerFormat.Can50)]
    [InlineData("02000000000046", null, BeerFormat.Bottle75)]
    public async Task Keeps_the_format_that_a_stored_code_was_shown_with(
        string storedCode,
        string? container,
        BeerFormat expected)
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        var beer = Guid.CreateVersion7();
        await database.MigrateAsync(BeforeTheFormats);
        await context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO beers (id, name, brand, variant, color, default_container, label_color, cap_color)
            VALUES ({beer}, 'La Factice Blonde', 'La Factice', 'Blonde', 'Blonde', 'Bottle75', '#f4e7c8', '#5a1520');
            INSERT INTO beer_codes (gtin, beer_id, container) VALUES ({storedCode}, {beer}, {container});
            """,
            TestContext.Current.CancellationToken);

        await database.MigrateAsync();

        Gtin.TryCreate(storedCode, out var gtin);
        var catalog = scope.ServiceProvider.GetRequiredService<IBeerCatalog>();
        var scanned = await catalog.FindByCodeAsync(gtin, TestContext.Current.CancellationToken);
        scanned!.Code.Format.Should().Be(expected);
    }
}
