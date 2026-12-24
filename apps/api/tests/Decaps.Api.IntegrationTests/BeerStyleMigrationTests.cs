using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class BeerStyleMigrationTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    private const string BeforeTheCodes = "Initial";

    [Theory]
    [InlineData("Abbaye", BeerStyle.Abbey)]
    [InlineData("Pils", BeerStyle.Lager)]
    [InlineData("Pale Ale", BeerStyle.PaleAle)]
    [InlineData("Blanche", null)]
    [InlineData("Forte", null)]
    public async Task Turns_the_French_styles_already_stored_into_codes(string stored, BeerStyle? expected)
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        var migrator = context.Database.GetService<IMigrator>();
        await migrator.MigrateAsync(BeforeTheCodes, TestContext.Current.CancellationToken);
        await context.Database.ExecuteSqlAsync(
            $"UPDATE beers SET style = {stored}",
            TestContext.Current.CancellationToken);

        await migrator.MigrateAsync(cancellationToken: TestContext.Current.CancellationToken);

        var style = await context.Beers.Select(beer => beer.Style).SingleAsync(TestContext.Current.CancellationToken);
        style.Should().Be(expected);
    }
}
