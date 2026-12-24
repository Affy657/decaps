using AwesomeAssertions;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace Decaps.Api.IntegrationTests;

public sealed class CollectionPersistenceTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    public async ValueTask InitializeAsync() =>
        await InDatabaseAsync(context => context.Members.ExecuteDeleteAsync(TestContext.Current.CancellationToken));

    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    [Fact]
    public async Task Keeps_a_member()
    {
        var adrien = Join("Adrien");

        await AddAsync(adrien);

        var stored = await InDatabaseAsync(context => context.Members.SingleAsync(TestContext.Current.CancellationToken));
        stored.Should().BeEquivalentTo(adrien);
    }

    [Theory]
    [InlineData("Éloïse", "eloise")]
    [InlineData("LUCAS", "lucas")]
    public async Task Refuses_a_username_that_differs_only_by_its_accents_or_its_case(string taken, string candidate)
    {
        await AddAsync(Join(taken));

        var add = () => AddAsync(Join(candidate));

        (await add.Should().ThrowAsync<DbUpdateException>()).WithInnerException<PostgresException>()
            .Which.ConstraintName.Should().Be("ix_members_username_key");
    }

    [Fact]
    public async Task Keeps_a_beer_with_its_formats()
    {
        var member = Join("Adrien");
        var collected = CollectedBeer.Uncap(member.Id, PostgresApiFixture.Blonde, ScanOf(BeerFormat.Can50));
        collected.Add(ScanOf(BeerFormat.Bottle33));
        await AddAsync(member);

        await AddAsync(collected);

        var stored = await InDatabaseAsync(
            context => context.CollectedBeers.SingleAsync(TestContext.Current.CancellationToken));
        stored.Should().BeEquivalentTo(collected);
    }

    [Fact]
    public async Task Finds_the_beer_that_another_request_added_first()
    {
        var member = Join("Adrien");
        var first = CollectedBeer.Uncap(member.Id, PostgresApiFixture.Blonde, ScanOf(BeerFormat.Can50));
        var second = CollectedBeer.Uncap(member.Id, PostgresApiFixture.Blonde, ScanOf(BeerFormat.Can50));
        await AddAsync(member);
        await AddAsync(first);
        using var scope = database.CreateScope();
        var store = scope.ServiceProvider.GetRequiredService<ICollectionStore>();

        (await store.TrySaveAsync(second, TestContext.Current.CancellationToken)).Should().BeFalse();

        var stored = await store.FindAsync(member.Id, first.BeerId, TestContext.Current.CancellationToken);
        stored.Should().BeEquivalentTo(first);
    }

    [Fact]
    public async Task Erases_the_collection_with_its_member()
    {
        var member = Join("Adrien");
        await AddAsync(member);
        await AddAsync(CollectedBeer.Uncap(member.Id, PostgresApiFixture.Blonde, ScanOf(BeerFormat.Can50)));

        await InDatabaseAsync(context => context.Members.ExecuteDeleteAsync(TestContext.Current.CancellationToken));

        (await InDatabaseAsync(context => context.CollectedBeers.CountAsync(TestContext.Current.CancellationToken)))
            .Should().Be(0);
    }

    [Fact]
    public async Task Never_deletes_a_code_that_someone_scanned()
    {
        var member = Join("Adrien");
        await AddAsync(member);
        await AddAsync(CollectedBeer.Uncap(member.Id, PostgresApiFixture.Blonde, ScanOf(BeerFormat.Can50)));

        var delete = () => InDatabaseAsync(
            context => context.BeerCodes.ExecuteDeleteAsync(TestContext.Current.CancellationToken));

        await delete.Should().ThrowAsync<PostgresException>();
    }

    [Fact]
    public async Task Never_deletes_a_beer_that_someone_collected()
    {
        var beer = new Beer
        {
            Id = new BeerId(Guid.CreateVersion7()),
            Name = "La Factice Brune",
            Brand = "La Factice",
            Variant = "Brune",
            Color = BeerColor.Brown,
        };
        var member = Join("Adrien");
        await AddAsync(beer);
        await AddAsync(member);
        await AddAsync(CollectedBeer.Uncap(member.Id, beer.Id, ScanOf(BeerFormat.Can50)));

        var delete = () => InDatabaseAsync(context => context.Beers
            .Where(candidate => candidate.Id == beer.Id)
            .ExecuteDeleteAsync(TestContext.Current.CancellationToken));

        (await delete.Should().ThrowAsync<PostgresException>()).Which.TableName.Should().Be("collection_beers");
    }

    private static Member Join(string name)
    {
        Username.TryCreate(name, out var username);
        return Member.Join(username, new EmailHash(name), BadgeColor.Amber, MemberLanguage.French, Now);
    }

    private static BeerScan ScanOf(BeerFormat format)
    {
        Gtin.TryCreate(PostgresApiFixture.CanCode, out var code);
        return new BeerScan(new ScanId(Guid.CreateVersion7()), code, format, Now);
    }

    private Task<int> AddAsync(object entity) => InDatabaseAsync(context =>
    {
        context.Add(entity);
        return context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });

    private async Task<TResult> InDatabaseAsync<TResult>(Func<DecapsDbContext, Task<TResult>> act)
    {
        using var scope = database.CreateScope();
        return await act(scope.ServiceProvider.GetRequiredService<DecapsDbContext>());
    }
}
