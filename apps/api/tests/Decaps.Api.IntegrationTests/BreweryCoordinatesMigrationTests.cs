using AwesomeAssertions;
using Decaps.Domain.Breweries;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class BreweryCoordinatesMigrationTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    private const string BeforeTheCoordinates = "ExtraAdditions";

    private static readonly Guid Known = Guid.Parse("2b137e8a-17fd-8ba7-99c0-d09975881681");
    private static readonly Guid Moved = Guid.Parse("4dda8bc7-ef11-8795-91bd-251f62f00c7f");

    [Fact]
    public async Task Places_the_known_breweries_that_did_not_move()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await database.MigrateAsync(BeforeTheCoordinates);
        await context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO breweries (id, name, country, city)
            VALUES ({Known}, 'La Première', 'Be', 'Achouffe'), ({Moved}, 'La Deuxième', 'Be', 'Ailleurs');
            """,
            TestContext.Current.CancellationToken);

        await database.MigrateAsync();

        (await FindAsync(Known)).Should().Be(Coordinates.Of(50.1506m, 5.7453m));
        (await FindAsync(Moved)).Should().BeNull();

        async Task<Coordinates?> FindAsync(Guid id) =>
            (await context.Breweries.AsNoTracking().SingleAsync(
                brewery => brewery.Id == new BreweryId(id),
                TestContext.Current.CancellationToken)).Coordinates;
    }
}
