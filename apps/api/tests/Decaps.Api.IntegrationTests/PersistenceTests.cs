using AwesomeAssertions;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace Decaps.Api.IntegrationTests;

public sealed class PersistenceTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public void Every_change_of_the_model_has_its_migration()
    {
        using var context = new DesignTimeDbContextFactory().CreateDbContext([]);

        context.Database.HasPendingModelChanges().Should().BeFalse();
    }

    [Fact]
    public void Opens_few_connections_so_that_a_small_database_answers_a_crowd()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();

        new NpgsqlConnectionStringBuilder(context.Database.GetConnectionString()).MaxPoolSize.Should().Be(10);
    }

    [Fact]
    public async Task Refuses_to_read_a_code_that_was_corrupted()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.Database.ExecuteSqlAsync(
            $"update beer_codes set gtin = 'corrupted' where gtin = {PostgresApiFixture.CanCode}",
            TestContext.Current.CancellationToken);

        var read = () => context.BeerCodes.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken);

        await read.Should().ThrowAsync<InvalidOperationException>().WithMessage("Invalid GTIN in database: corrupted");
    }

    [Fact]
    public async Task Refuses_to_read_a_username_that_was_corrupted()
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.Database.ExecuteSqlAsync(
            $"update members set username = 'Zoé!' where username = {PostgresApiFixture.KnownMember}",
            TestContext.Current.CancellationToken);

        var read = () => context.Members.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken);

        await read.Should().ThrowAsync<InvalidOperationException>().WithMessage("Invalid username in database: Zoé!");
    }

    [Fact]
    public async Task Refuses_to_read_a_rating_that_was_corrupted()
    {
        using var member = await database.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde);
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.Database.ExecuteSqlAsync(
            $"update collection_beers set rating = 9.9",
            TestContext.Current.CancellationToken);

        var read = () => context.CollectedBeers.AsNoTracking().ToListAsync(TestContext.Current.CancellationToken);

        await read.Should().ThrowAsync<InvalidOperationException>().WithMessage("Invalid rating in database: 9.9");
    }
}
