using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using ModelContextProtocol.Client;
using static Decaps.Api.IntegrationTests.ClaudeCalls;

namespace Decaps.Api.IntegrationTests;

public sealed class AssistantRepairTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private McpClient _claude = null!;

    public async ValueTask InitializeAsync()
    {
        await api.InDatabaseAsync(context =>
            context.CatalogRepairs.ExecuteDeleteAsync(TestContext.Current.CancellationToken));
        _claude = await ConnectAsync(api);
    }

    public ValueTask DisposeAsync() => _claude.DisposeAsync();

    [Fact]
    public async Task Asks_for_a_yes_before_each_repair()
    {
        var tools = await _claude.ListToolsAsync(cancellationToken: TestContext.Current.CancellationToken);

        var repairs = tools.Where(tool => tool.Name is "replace_code" or "move_code" or "merge_beers").ToList();
        repairs.Should().HaveCount(3).And.AllSatisfy(tool =>
        {
            tool.Description.Should().Contain("wait for their yes");
            tool.ProtocolTool.Annotations!.DestructiveHint.Should().BeTrue();
        });
        _claude.ServerInstructions.Should().Contain("is never this yes");
    }

    [Fact]
    public async Task Replaces_a_misread_code()
    {
        var beer = await NamedBeerAsync();
        var (misread, right) = (await api.AddCodeAsync(beer.Id), SampleCodes.Next());

        await CallAsync(_claude, "replace_code", Replacing(beer, misread, right));

        (await CodesOfAsync(beer.Id)).Should().Equal(right);
        var repair = await ReadOnlyRepairAsync();
        TextOf(repair, "kind").Should().Be("codeReplaced");
        TextOf(repair, "beerName").Should().Be(beer.Name);
        TextOf(repair, "code").Should().Be(right.Value);
        TextOf(repair, "before").Should().Be(misread.Value);
        repair.GetProperty("beerId").GetGuid().Should().Be(beer.Id.Value);
    }

    [Fact]
    public async Task Moves_a_code_to_the_right_beer()
    {
        var (wrong, right) = (await NamedBeerAsync(), await NamedBeerAsync());
        var code = await api.AddCodeAsync(wrong.Id);

        await CallAsync(_claude, "move_code", Moving(code, wrong, right));

        (await CodesOfAsync(right.Id)).Should().Equal(code);
        var repair = await ReadOnlyRepairAsync();
        TextOf(repair, "kind").Should().Be("codeMoved");
        TextOf(repair, "beerName").Should().Be(right.Name);
        TextOf(repair, "code").Should().Be(code.Value);
        TextOf(repair, "before").Should().Be(wrong.Name);
    }

    [Fact]
    public async Task Merges_a_duplicate_and_keeps_its_name_once_it_is_gone()
    {
        var (kept, duplicate) = (await NamedBeerAsync(), await NamedBeerAsync());
        var code = await api.AddCodeAsync(duplicate.Id);

        await CallAsync(_claude, "merge_beers", Merging(kept, duplicate));

        (await CodesOfAsync(kept.Id)).Should().Equal(code);
        (await FindNameAsync(duplicate.Id)).Should().BeNull();
        var repair = await ReadOnlyRepairAsync();
        TextOf(repair, "kind").Should().Be("beersMerged");
        TextOf(repair, "beerName").Should().Be(kept.Name);
        TextOf(repair, "before").Should().Be(duplicate.Name);
        repair.GetProperty("code").ValueKind.Should().Be(JsonValueKind.Null);
    }

    [Fact]
    public async Task Keeps_the_trace_of_a_repair_once_the_beer_is_deleted()
    {
        var (kept, duplicate) = (await NamedBeerAsync(), await NamedBeerAsync());
        await CallAsync(_claude, "merge_beers", Merging(kept, duplicate));
        await api.InDatabaseAsync(context => context.Beers
            .Where(beer => beer.Id == kept.Id)
            .ExecuteDeleteAsync(TestContext.Current.CancellationToken));

        var repair = await ReadOnlyRepairAsync();

        TextOf(repair, "beerName").Should().Be(kept.Name);
        repair.GetProperty("beerId").ValueKind.Should().Be(JsonValueKind.Null);
    }

    [Fact]
    public async Task Refuses_a_merge_that_does_not_name_the_two_beers()
    {
        var (kept, duplicate) = (await NamedBeerAsync(), await NamedBeerAsync());
        var unknown = new NamedBeer(new BeerId(Guid.CreateVersion7()), kept.Name);

        await RefuseAsync(_claude, "merge_beers", Merging(kept, duplicate with { Name = kept.Name }), WrongName);
        await RefuseAsync(_claude, "merge_beers", Merging(unknown, duplicate), "Nothing in the catalog has this id. The change may already be done.");
        await RefuseAsync(_claude, "merge_beers", Merging(kept, kept), "Give two different ones.");

        (await FindNameAsync(duplicate.Id)).Should().Be(duplicate.Name);
        (await CountRepairsAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Refuses_to_keep_a_beer_that_nobody_checked()
    {
        var (kept, duplicate) = (await NamedBeerAsync(), await NamedBeerAsync());
        await api.AddNewBeerToCheckAsync(kept.Id);

        await RefuseAsync(
            _claude,
            "merge_beers",
            Merging(kept, duplicate),
            "Nobody has checked this beer yet: keep the other one, or ask the admin to check it first.");

        (await FindNameAsync(duplicate.Id)).Should().Be(duplicate.Name);
        (await CountRepairsAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Refuses_a_code_that_is_not_where_it_was_said()
    {
        var (beer, other) = (await NamedBeerAsync(), await NamedBeerAsync());
        var (code, taken) = (await api.AddCodeAsync(beer.Id), await api.AddCodeAsync(other.Id));

        await RefuseAsync(_claude, "replace_code", Replacing(other, code, SampleCodes.Next()), CodeElsewhere);
        await RefuseAsync(_claude, "move_code", Moving(code, other, beer), CodeElsewhere);
        await RefuseAsync(
            _claude,
            "replace_code",
            Replacing(beer, code, taken),
            "The right code is already in the catalog, on another beer or on a pack.");
        await RefuseAsync(_claude, "replace_code", Replacing(beer, code, code), "Give two different ones.");
        await RefuseAsync(
            _claude,
            "replace_code",
            new() { ["beer"] = Of(beer), ["misread"] = code.Value, ["right"] = "12345" },
            "A code has 14 digits, and the last one checks the others.");

        (await CodesOfAsync(beer.Id)).Should().Equal(code);
        (await CountRepairsAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Stops_after_the_repairs_of_a_day()
    {
        var beer = await NamedBeerAsync();
        var code = await api.AddCodeAsync(beer.Id);
        var now = TimeProvider.System.GetUtcNow();
        await AddRepairsAsync(CatalogRepair.DailyLimit, now.AddHours(-25));
        await AddRepairsAsync(CatalogRepair.DailyLimit - 1, now.AddHours(-23));
        var right = SampleCodes.Next();
        await CallAsync(_claude, "replace_code", Replacing(beer, code, right));

        await RefuseAsync(
            _claude,
            "replace_code",
            Replacing(beer, right, code),
            "20 changes were made in the last 24 hours, the most that these tools can do. The admin can go on by hand.");

        (await CodesOfAsync(beer.Id)).Should().Equal(right);
    }

    [Fact]
    public async Task Counts_the_repairs_asked_at_the_same_time()
    {
        var beers = await Task.WhenAll(Enumerable.Range(0, 4).Select(async _ =>
        {
            var beer = await NamedBeerAsync();
            return (Beer: beer, Code: await api.AddCodeAsync(beer.Id), Right: SampleCodes.Next());
        }));
        await AddRepairsAsync(CatalogRepair.DailyLimit - 1, TimeProvider.System.GetUtcNow());

        var answers = await Task.WhenAll(beers.Select(asked =>
            AskAsync(_claude, "replace_code", Replacing(asked.Beer, asked.Code, asked.Right))));

        answers.Should().ContainSingle(answer => !answer.IsError);
        (await CountRepairsAsync()).Should().Be(CatalogRepair.DailyLimit);
    }

    private const string WrongName =
        "This id is not the one of the beer you named. Read both beers again, and show them to the person again.";

    private const string CodeElsewhere = "This beer does not have this code. The change may already be done.";

    private static Dictionary<string, object?> Replacing(NamedBeer beer, Gtin misread, Gtin right) =>
        new() { ["beer"] = Of(beer), ["misread"] = misread.Value, ["right"] = right.Value };

    private static Dictionary<string, object?> Moving(Gtin code, NamedBeer from, NamedBeer to) =>
        new() { ["code"] = code.Value, ["from"] = Of(from), ["to"] = Of(to) };

    private static Dictionary<string, object?> Merging(NamedBeer kept, NamedBeer duplicate) =>
        new() { ["kept"] = Of(kept), ["duplicate"] = Of(duplicate) };

    private static object Of(NamedBeer beer) => new { id = beer.Id.Value, name = beer.Name };

    private static string? TextOf(JsonElement repair, string property) => repair.GetProperty(property).GetString();

    private async Task<NamedBeer> NamedBeerAsync()
    {
        var beer = await api.AddBeerAsync();
        var name = $"Bobard {beer.Value}";
        await api.InDatabaseAsync(context => context.Beers
            .Where(known => known.Id == beer)
            .ExecuteUpdateAsync(
                change => change.SetProperty(known => known.Name, name),
                TestContext.Current.CancellationToken));
        return new NamedBeer(beer, name);
    }

    private Task<string?> FindNameAsync(BeerId beer) => api.InDatabaseAsync(context => context.Beers
        .Where(known => known.Id == beer)
        .Select(known => known.Name)
        .SingleOrDefaultAsync(TestContext.Current.CancellationToken));

    private Task<List<Gtin>> CodesOfAsync(BeerId beer) => api.InDatabaseAsync(context => context.BeerCodes
        .Where(code => code.BeerId == beer)
        .Select(code => code.Gtin)
        .ToListAsync(TestContext.Current.CancellationToken));

    private Task<int> CountRepairsAsync() => api.InDatabaseAsync(context =>
        context.CatalogRepairs.CountAsync(TestContext.Current.CancellationToken));

    private Task<int> AddRepairsAsync(int count, DateTimeOffset at) => api.InDatabaseAsync(async context =>
    {
        var beer = new NamedBeer(await api.AddBeerAsync(), "Bobard");
        context.AddRange(Enumerable.Range(0, count).Select(_ => CatalogRepair.Merge(beer, beer, at)));
        return await context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });

    private async Task<JsonElement> ReadOnlyRepairAsync()
    {
        using var admin = await api.CreateAdminClientAsync();
        var page = await admin.GetFromJsonAsync<JsonElement>(
            new Uri("/admin/assistant", UriKind.Relative),
            TestContext.Current.CancellationToken);
        page.GetProperty("repairCount").GetInt32().Should().Be(1);
        return page.GetProperty("repairs").EnumerateArray().Should().ContainSingle().Subject;
    }
}
