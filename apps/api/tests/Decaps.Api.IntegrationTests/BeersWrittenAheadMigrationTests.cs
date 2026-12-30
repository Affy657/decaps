using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class BeersWrittenAheadMigrationTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    private const string BeforeTheMark = "ReceivedNotifications";

    private static readonly Guid FromAList = Guid.Parse("2b137e8a-17fd-8ba7-99c0-d09975881681");
    private static readonly Guid FromAChat = Guid.Parse("01a2c2c1-6c18-72dc-b0b3-2600d396ac03");
    private static readonly Guid FromAMember = Guid.Parse("01a2c2c1-7066-72ae-b1be-d9f5b0969c6b");

    [Fact]
    public async Task Marks_the_beers_that_no_member_sent()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await database.MigrateAsync(BeforeTheMark);
        await context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO beers (id, name)
            VALUES ({FromAList}, 'Une Première'), ({FromAChat}, 'Une Deuxième'), ({FromAMember}, 'Une Troisième');
            INSERT INTO catalog_facts (id, beer_id, field, value, source, filled_at)
            VALUES
                (gen_random_uuid(), {FromAChat}, 'Name', 'Une Deuxième', 'https://brasserie.example', now()),
                (gen_random_uuid(), {FromAMember}, 'Brand', 'Une', 'https://brasserie.example', now());
            """,
            TestContext.Current.CancellationToken);

        await database.MigrateAsync();

        var marked = await context.Beers.AsNoTracking()
            .Where(beer => beer.IsWrittenAhead)
            .Select(beer => beer.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
        marked.Should().BeEquivalentTo([new BeerId(FromAList), new BeerId(FromAChat)]);
    }
}
