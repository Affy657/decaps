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
        await database.InDatabaseAsync(context => context.Members.ExecuteDeleteAsync(TestContext.Current.CancellationToken));

    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    [Fact]
    public async Task Keeps_a_member()
    {
        var adrien = Join("Adrien");

        await AddAsync(adrien);

        var stored = await database.InDatabaseAsync(context => context.Members.SingleAsync(TestContext.Current.CancellationToken));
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

        var stored = await database.InDatabaseAsync(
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
    public async Task Refuses_a_change_to_a_beer_that_another_request_changed()
    {
        var changed = await ChangeAfterAsync(RaiseVersionAsync, collected => collected.Like(true));

        changed.Should().BeFalse();
    }

    [Fact]
    public async Task Does_not_erase_a_beer_that_another_request_changed()
    {
        var erased = await ChangeAfterAsync(RaiseVersionAsync, collected => collected.Forget(Now));

        erased.Should().BeFalse();
        (await database.InDatabaseAsync(context => context.CollectedBeers.CountAsync(TestContext.Current.CancellationToken)))
            .Should().Be(1);
    }

    [Fact]
    public async Task Holds_no_format_while_it_waits_for_the_beer()
    {
        var connectionString = await database.InDatabaseAsync(context => Task.FromResult(context.Database.GetConnectionString()));
        await using var other = new NpgsqlConnection(connectionString);
        await other.OpenAsync(TestContext.Current.CancellationToken);
        await using var transaction = await other.BeginTransactionAsync(TestContext.Current.CancellationToken);

        var erasure = await ChangeAfterAsync(
            _ => ExecuteAsync(new NpgsqlCommand("UPDATE collection_beers SET version = version + 1", other, transaction)),
            collected => collected.Forget(Now),
            async save =>
            {
                await database.WaitForABlockedRequestAsync();
                await ExecuteAsync(new NpgsqlCommand("SELECT 1 FROM collection_formats FOR UPDATE NOWAIT", other, transaction));
                await transaction.CommitAsync(TestContext.Current.CancellationToken);
                return await save;
            });

        erasure.Should().BeFalse();
    }

    [Fact]
    public async Task Refuses_a_change_to_a_beer_that_was_just_erased()
    {
        var changed = await ChangeAfterAsync(
            collected => collected.ExecuteDeleteAsync(TestContext.Current.CancellationToken),
            collected => collected.Like(true));

        changed.Should().BeFalse();
    }

    [Fact]
    public async Task Leaves_one_discovery_when_two_members_find_a_beer_at_the_same_time()
    {
        var (adrien, lucas) = (Join("Adrien"), Join("Lucas"));
        await AddAsync(adrien);
        await AddAsync(lucas);
        var beer = await database.AddBeerAsync();

        (await TryDiscoverAsync(adrien, beer)).Should().BeTrue();
        (await TryDiscoverAsync(lucas, beer)).Should().BeFalse();

        var stored = await database.InDatabaseAsync(
            context => context.CollectedBeers.SingleAsync(TestContext.Current.CancellationToken));
        stored.MemberId.Should().Be(adrien.Id);
    }

    [Fact]
    public async Task Waits_for_the_member_who_is_discovering_the_beer()
    {
        var lucas = Join("Lucas");
        await AddAsync(lucas);
        var beer = await database.AddBeerAsync();
        await using var other = new NpgsqlConnection(database.ConnectionString);
        await other.OpenAsync(TestContext.Current.CancellationToken);
        await using var transaction = await other.BeginTransactionAsync(TestContext.Current.CancellationToken);
        await using var hold = new NpgsqlCommand("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", other, transaction);
        hold.Parameters.AddWithValue(beer.Value.ToString());
        await hold.ExecuteNonQueryAsync(TestContext.Current.CancellationToken);

        var discovery = TryDiscoverAsync(lucas, beer);
        await Task.WhenAny(discovery, Task.Delay(TimeSpan.FromSeconds(1), TestContext.Current.CancellationToken));

        discovery.IsCompleted.Should().BeFalse();
        await transaction.CommitAsync(TestContext.Current.CancellationToken);
        (await discovery).Should().BeTrue();
    }

    [Fact]
    public async Task Lets_the_discoverer_change_a_beer_that_others_added_since()
    {
        var (adrien, lucas) = (Join("Adrien"), Join("Lucas"));
        await AddAsync(adrien);
        await AddAsync(lucas);
        var beer = await database.AddBeerAsync();
        await TryDiscoverAsync(adrien, beer);
        await AddAsync(CollectedBeer.Uncap(lucas.Id, beer, ScanOf(BeerFormat.Can50)));

        var isLiked = await InStoreAsync(async store =>
        {
            var collected = await store.FindAsync(adrien.Id, beer, TestContext.Current.CancellationToken);
            collected!.Like(true);
            return await store.TrySaveAsync(collected, TestContext.Current.CancellationToken);
        });

        isLiked.Should().BeTrue();
    }

    [Fact]
    public async Task Erases_the_collection_with_its_member()
    {
        var member = Join("Adrien");
        await AddAsync(member);
        await AddAsync(CollectedBeer.Uncap(member.Id, PostgresApiFixture.Blonde, ScanOf(BeerFormat.Can50)));

        await database.InDatabaseAsync(context => context.Members.ExecuteDeleteAsync(TestContext.Current.CancellationToken));

        (await database.InDatabaseAsync(context => context.CollectedBeers.CountAsync(TestContext.Current.CancellationToken)))
            .Should().Be(0);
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

        var delete = () => database.InDatabaseAsync(context => context.Beers
            .Where(candidate => candidate.Id == beer.Id)
            .ExecuteDeleteAsync(TestContext.Current.CancellationToken));

        (await delete.Should().ThrowAsync<PostgresException>()).Which.TableName.Should().Be("collection_beers");
    }

    [Fact]
    public async Task Does_not_bring_back_a_removed_beer_when_the_schema_goes_back()
    {
        var member = Join("Adrien");
        var collected = CollectedBeer.Uncap(member.Id, PostgresApiFixture.Blonde, ScanOf(BeerFormat.Can50));
        collected.Remove(Now);
        await AddAsync(member);
        await AddAsync(collected);

        await database.MigrateAsync("SignIn");
        await database.MigrateAsync();

        (await database.InDatabaseAsync(context => context.CollectedBeers.CountAsync(TestContext.Current.CancellationToken)))
            .Should().Be(0);
    }

    private Task<bool> TryDiscoverAsync(Member member, BeerId beer) => InStoreAsync(store =>
    {
        var collected = CollectedBeer.Uncap(member.Id, beer, ScanOf(BeerFormat.Can50));
        collected.Discover();
        return store.TrySaveAsync(collected, TestContext.Current.CancellationToken);
    });

    private async Task<T> InStoreAsync<T>(Func<ICollectionStore, Task<T>> act)
    {
        using var scope = database.CreateScope();
        return await act(scope.ServiceProvider.GetRequiredService<ICollectionStore>());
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

    private static Task RaiseVersionAsync(IQueryable<CollectedBeer> collected) => collected.ExecuteUpdateAsync(
        change => change.SetProperty(beer => EF.Property<int>(beer, "Version"), beer => EF.Property<int>(beer, "Version") + 1),
        TestContext.Current.CancellationToken);

    private async Task<bool> ChangeAfterAsync(
        Func<IQueryable<CollectedBeer>, Task> interfere,
        Action<CollectedBeer> change,
        Func<Task<bool>, Task<bool>>? meanwhile = null)
    {
        var member = Join("Adrien");
        await AddAsync(member);
        var stored = CollectedBeer.Uncap(member.Id, PostgresApiFixture.Blonde, ScanOf(BeerFormat.Can50));
        stored.Remove(Now);
        await AddAsync(stored);
        using var scope = database.CreateScope();
        var store = scope.ServiceProvider.GetRequiredService<ICollectionStore>();
        var collected = await store.FindAsync(member.Id, PostgresApiFixture.Blonde, TestContext.Current.CancellationToken)
            ?? throw new InvalidOperationException("The beer is missing.");
        await database.InDatabaseAsync(async context =>
        {
            await interfere(context.CollectedBeers);
            return true;
        });

        change(collected);
        var save = store.TrySaveAsync(collected, TestContext.Current.CancellationToken);
        return await (meanwhile is null ? save : meanwhile(save));
    }

    private static async Task ExecuteAsync(NpgsqlCommand command)
    {
        await using (command)
        {
            await command.ExecuteNonQueryAsync(TestContext.Current.CancellationToken);
        }
    }

    private Task<int> AddAsync(object entity) => database.InDatabaseAsync(context =>
    {
        context.Add(entity);
        return context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });
}
