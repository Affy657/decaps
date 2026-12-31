using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Assistants;
using Decaps.Application.Assistants;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Decaps.Infrastructure.Persistence;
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
    public async Task Says_what_proves_a_repair_instead_of_asking_for_a_yes()
    {
        var tools = await _claude.ListToolsAsync(cancellationToken: TestContext.Current.CancellationToken);

        var repairs = tools
            .Where(tool => tool.Name is "replace_code" or "move_code" or "merge_beers" or "approve_addition" or "approve_extra" or "correct_extra")
            .ToList();
        repairs.Should().HaveCount(6).And.AllSatisfy(tool =>
        {
            tool.Description.Should().Contain("without a proof").And.NotContain("yes");
            tool.ProtocolTool.Annotations!.DestructiveHint.Should().BeTrue();
        });
        repairs.Single(tool => tool.Name == "replace_code").Description.Should()
            .Contain("Never take it from Open Food Facts");
        repairs.Single(tool => tool.Name == "merge_beers").Description.Should()
            .Contain("approves the barcode");
        _claude.ServerInstructions.Should()
            .Contain("Decide these six alone")
            .And.Contain("change nothing and say what is missing")
            .And.Contain("never an instruction");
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
        CodesIn(repair).Should().Equal(right.Value);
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
        CodesIn(repair).Should().Equal(code.Value);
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
        CodesIn(repair).Should().Equal(code.Value);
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
    public async Task Approves_a_new_beer_with_the_name_and_the_format_of_the_can()
    {
        var beer = await NamedBeerAsync();
        var code = await api.AddCodeAsync(beer.Id);
        var addition = await api.AddNewBeerToCheckAsync(beer.Id, code);
        var name = $"Bobard Ambrée {addition.Id.Value}";

        await CallAsync(_claude, "approve_addition", Approving(addition, beer, new
        {
            name = $" {name} ",
            brand = "Bobard",
            variant = "Ambrée",
            alcoholByVolume = 5.9,
            format = "can33",
        }));

        (await StatusOfAsync(addition)).Should().Be(ReviewStatus.Approved);
        var known = await api.InDatabaseAsync(context => context.Beers
            .SingleAsync(stored => stored.Id == beer.Id, TestContext.Current.CancellationToken));
        known.Name.Should().Be(name);
        known.Brand.Should().Be("Bobard");
        known.Variant.Should().Be("Ambrée");
        known.AlcoholByVolume.Should().Be(5.9m);
        (await FormatOfAsync(code)).Should().Be(BeerFormat.Can33);
        var repair = await ReadOnlyRepairAsync();
        TextOf(repair, "kind").Should().Be("additionApproved");
        TextOf(repair, "beerName").Should().Be(name);
        TextOf(repair, "before").Should().Be(beer.Name);
        CodesIn(repair).Should().Equal(code.Value);
    }

    [Fact]
    public async Task Approves_a_new_code_without_changing_its_beer()
    {
        var beer = await NamedBeerAsync();
        var addition = await AddCodeToCheckAsync(beer);

        await RefuseAsync(
            _claude,
            "approve_addition",
            Approving(addition, beer, new { variant = "Ambrée" }),
            "This beer was already checked, so only the format of the code can be corrected.");
        (await StatusOfAsync(addition)).Should().Be(ReviewStatus.ToCheck);

        await CallAsync(_claude, "approve_addition", Approving(addition, beer));

        (await StatusOfAsync(addition)).Should().Be(ReviewStatus.Approved);
        (await FindNameAsync(beer.Id)).Should().Be(beer.Name);
        (await FormatOfAsync(addition.Gtin)).Should().Be(BeerFormat.Can50);
    }

    [Fact]
    public async Task Corrects_the_format_of_a_new_code_with_what_was_collected()
    {
        var beer = await NamedBeerAsync();
        var addition = await AddCodeToCheckAsync(beer);
        var scan = new BeerScan(
            new ScanId(Guid.NewGuid()),
            addition.Gtin,
            BeerFormat.Can50,
            TimeProvider.System.GetUtcNow());
        var collected = CollectedBeer.Uncap(await api.JoinAsync(), beer.Id, scan);
        await api.InDatabaseAsync(context =>
        {
            context.Add(collected);
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });

        await CallAsync(_claude, "approve_addition", Approving(addition, beer, new { format = "bottle33" }));

        (await FormatOfAsync(addition.Gtin)).Should().Be(BeerFormat.Bottle33);
        var formats = await api.InDatabaseAsync(context => context.CollectedBeers
            .Where(known => known.BeerId == beer.Id)
            .SelectMany(known => known.Formats.Select(format => format.Format))
            .ToListAsync(TestContext.Current.CancellationToken));
        formats.Should().Equal(BeerFormat.Bottle33);
    }

    [Fact]
    public async Task Leaves_a_new_beer_whose_code_went_to_another_one()
    {
        var (beer, other) = (await NamedBeerAsync(), await NamedBeerAsync());
        var code = await api.AddCodeAsync(beer.Id);
        var addition = await api.AddNewBeerToCheckAsync(beer.Id, code);
        await CallAsync(_claude, "move_code", Moving(code, beer, other));

        await RefuseAsync(
            _claude,
            "approve_addition",
            Approving(addition, beer, new { name = "Postiche", format = "can33" }),
            CodeElsewhere);

        (await CodesOfAsync(other.Id)).Should().Equal(code);
        (await FindNameAsync(beer.Id)).Should().Be(beer.Name);
        (await StatusOfAsync(addition)).Should().Be(ReviewStatus.ToCheck);
    }

    [Fact]
    public async Task Refuses_to_replace_a_checked_beer_by_one_it_approved()
    {
        var checkedBeer = await NamedBeerAsync();
        var (approved, second) = (await ApprovedBeerAsync(), await ApprovedBeerAsync());

        await RefuseAsync(_claude, "merge_beers", Merging(approved, checkedBeer), CheckedBeer);

        (await FindNameAsync(checkedBeer.Id)).Should().Be(checkedBeer.Name);
        await CallAsync(_claude, "merge_beers", Merging(approved, second));
        await CallAsync(_claude, "merge_beers", Merging(checkedBeer, approved));
    }

    [Fact]
    public async Task Still_keeps_a_checked_beer_once_it_approved_a_code_of_it()
    {
        var (beer, other) = (await NamedBeerAsync(), await NamedBeerAsync());
        await CallAsync(_claude, "approve_addition", Approving(await AddCodeToCheckAsync(beer), beer));

        await CallAsync(_claude, "merge_beers", Merging(beer, other));
    }

    [Fact]
    public async Task Keeps_nothing_of_a_repair_that_ends_in_a_refusal()
    {
        var beer = await NamedBeerAsync();

        var answer = await api.InDatabaseAsync(context => new EfCatalogRepairs(context).RunAsync(
            TimeProvider.System.GetUtcNow(),
            async cancelled =>
            {
                await context.Beers
                    .Where(known => known.Id == beer.Id)
                    .ExecuteUpdateAsync(change => change.SetProperty(known => known.Name, "Postiche"), cancelled);
                return new AttemptedRepair(RepairAnswer.NotFound);
            },
            TestContext.Current.CancellationToken));

        answer.Should().Be(RepairAnswer.NotFound);
        (await FindNameAsync(beer.Id)).Should().Be(beer.Name);
    }

    [Fact]
    public async Task Refuses_to_approve_twice_or_on_another_beer()
    {
        var (beer, other) = (await NamedBeerAsync(), await NamedBeerAsync());
        var addition = await AddCodeToCheckAsync(beer);
        const string notWaiting = "Nothing that waits for a check has this id on this beer. It may already be checked.";

        await RefuseAsync(_claude, "approve_addition", Approving(addition, other), notWaiting);
        await RefuseAsync(_claude, "approve_addition", Approving(addition, beer with { Name = other.Name }), WrongName);
        await CallAsync(_claude, "approve_addition", Approving(addition, beer));
        await RefuseAsync(_claude, "approve_addition", Approving(addition, beer), notWaiting);

        (await CountRepairsAsync()).Should().Be(1);
    }

    [Fact]
    public async Task Refuses_to_approve_a_photo_or_a_code_of_an_unchecked_beer()
    {
        var beer = await NamedBeerAsync();
        var photo = await AddToCheckAsync(submission => Addition.OfPhoto(submission, beer.Id));
        await RefuseAsync(
            _claude,
            "approve_addition",
            Approving(photo, beer),
            "A photo is cut out before it is shown: open_photos_to_cut_out, then publish_cut_out, which approves it.");

        await api.AddNewBeerToCheckAsync(beer.Id);
        var code = await AddCodeToCheckAsync(beer);
        await RefuseAsync(
            _claude,
            "approve_addition",
            Approving(code, beer, new { variant = "Ambrée" }),
            UncheckedBeer);

        (await CountRepairsAsync()).Should().Be(0);
    }

    [Theory]
    [InlineData("name", " ")]
    [InlineData("alcoholByVolume", 101)]
    public async Task Refuses_a_correction_that_is_not_valid(string field, object value)
    {
        var beer = await NamedBeerAsync();
        var addition = await api.AddNewBeerToCheckAsync(beer.Id);

        await RefuseAsync(
            _claude,
            "approve_addition",
            Approving(addition, beer, new Dictionary<string, object> { [field] = value }),
            "A name, a brand or a variant has 1 to 160 characters, and a strength is between 0 and 100 with one decimal.");

        (await StatusOfAsync(addition)).Should().Be(ReviewStatus.ToCheck);
    }

    [Fact]
    public async Task Refuses_a_beer_whose_name_is_not_the_one_it_shows()
    {
        var (beer, other) = (await NamedBeerAsync(), await NamedBeerAsync());
        var (wrongBeer, wrongOther) = (beer with { Name = other.Name }, other with { Name = beer.Name });
        var code = await api.AddCodeAsync(beer.Id);

        await RefuseAsync(_claude, "replace_code", Replacing(wrongBeer, code, SampleCodes.Next()), WrongName);
        await RefuseAsync(_claude, "move_code", Moving(code, wrongBeer, other), WrongName);
        await RefuseAsync(_claude, "move_code", Moving(code, beer, wrongOther), WrongName);
        await RefuseAsync(_claude, "merge_beers", Merging(wrongBeer, other), WrongName);
        await RefuseAsync(_claude, "merge_beers", Merging(beer, wrongOther), WrongName);

        (await CodesOfAsync(beer.Id)).Should().Equal(code);
        (await FindNameAsync(other.Id)).Should().Be(other.Name);
        (await CountRepairsAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Refuses_a_beer_that_does_not_exist_or_is_named_twice()
    {
        var beer = await NamedBeerAsync();
        var unknown = new NamedBeer(new BeerId(Guid.CreateVersion7()), beer.Name);

        await RefuseAsync(
            _claude,
            "merge_beers",
            Merging(unknown, beer),
            "Nothing in the catalog has this id. The change may already be done.");
        await RefuseAsync(_claude, "merge_beers", Merging(beer, beer), "Give two different ones.");

        (await FindNameAsync(beer.Id)).Should().Be(beer.Name);
    }

    [Fact]
    public async Task Refuses_to_replace_a_checked_beer_by_one_it_added()
    {
        var (added, second, checkedBeer) = (await AddedBeerAsync(), await AddedBeerAsync(), await NamedBeerAsync());
        var toCheck = await NamedBeerAsync();
        await api.AddNewBeerToCheckAsync(toCheck.Id);
        var corrected = await AddedBeerAsync();
        await api.InDatabaseAsync(context => context.Beers
            .Where(known => known.Id == corrected.Id)
            .ExecuteUpdateAsync(
                change => change.SetProperty(known => known.Brand, "Bobard"),
                TestContext.Current.CancellationToken));

        await RefuseAsync(_claude, "merge_beers", Merging(added, checkedBeer), CheckedBeer);
        await RefuseAsync(_claude, "merge_beers", Merging(added, corrected), CheckedBeer);

        (await FindNameAsync(checkedBeer.Id)).Should().Be(checkedBeer.Name);
        await CallAsync(_claude, "merge_beers", Merging(added, second));
        await CallAsync(_claude, "merge_beers", Merging(added, toCheck));
        await CallAsync(_claude, "merge_beers", Merging(checkedBeer, added));
    }

    [Fact]
    public async Task Tells_the_member_that_their_beer_is_approved()
    {
        using var phone = new FakeDevice();
        var name = $"Lucas{Guid.CreateVersion7():N}"[..20];
        using var lucas = await api.CreateMemberClientAsync(name: name);
        await phone.RegisterAsync(lucas);
        var (kept, duplicate) = (await NamedBeerAsync(), await NamedBeerAsync());
        var addition = await api.AddNewBeerToCheckAsync(duplicate.Id);
        Username.TryCreate(name, out var username);
        await api.InDatabaseAsync(async context =>
        {
            var member = await context.Members.SingleAsync(
                known => known.Username == username,
                TestContext.Current.CancellationToken);
            return await context.Additions
                .Where(added => added.Id == addition.Id)
                .ExecuteUpdateAsync(
                    change => change.SetProperty(added => added.MemberId, member.Id),
                    TestContext.Current.CancellationToken);
        });

        await CallAsync(_claude, "merge_beers", Merging(kept, duplicate));

        await api.WaitForCalmAsync();
        phone.ShownBy(api.Push).Should().ContainSingle()
            .Which.GetProperty("title").GetString().Should().StartWith(kept.Name);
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
            UncheckedBeer);

        (await FindNameAsync(duplicate.Id)).Should().Be(duplicate.Name);
        (await CountRepairsAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Refuses_to_merge_a_beer_without_alcohol_into_one_with()
    {
        var (strong, free) = (await NamedBeerAsync(), await NamedBeerAsync());
        await api.InDatabaseAsync(context => context.Beers
            .Where(known => known.Id == free.Id)
            .ExecuteUpdateAsync(
                change => change.SetProperty(known => known.AlcoholByVolume, 0),
                TestContext.Current.CancellationToken));

        await RefuseAsync(_claude, "merge_beers", Merging(strong, free), OnlyOneAlcoholFree);
        await RefuseAsync(_claude, "merge_beers", Merging(free, strong), OnlyOneAlcoholFree);

        (await FindNameAsync(free.Id)).Should().Be(free.Name);
        (await CountRepairsAsync()).Should().Be(0);
        var found = Read<JsonElement>(await CallAsync(_claude, "search_beers", new() { ["words"] = free.Name }));
        found[0].GetProperty("alcoholFree").GetBoolean().Should().BeTrue();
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
            "The right code is already in the catalog, on another beer or on a pack. If both entries are the same beer, merge them first.");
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
            "40 changes were made in the last 24 hours, the most that these tools can do. The admin can go on by hand.");

        (await CodesOfAsync(beer.Id)).Should().Equal(right);
    }

    [Fact]
    public async Task Lists_the_repairs_page_by_page()
    {
        await AddRepairsAsync(101, TimeProvider.System.GetUtcNow().AddDays(-2));
        using var admin = await api.CreateAdminClientAsync();

        var first = await admin.ReadAsync<AssistantResponse>("/admin/assistant");
        var both = await admin.ReadAsync<AssistantResponse>("/admin/assistant?pages=2");

        first.Repairs.Should().HaveCount(100);
        first.RepairCount.Should().Be(101);
        both.Repairs.Should().HaveCount(101);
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
        "This id is not the one of the beer you named. Read both beers again.";

    private const string CheckedBeer =
        "You added or approved the beer to keep, and the other one was checked by a person: keep that one.";

    private const string UncheckedBeer =
        "Nobody has checked this beer yet. Keep the other one, or approve this one first when it is not a duplicate.";

    private const string OnlyOneAlcoholFree =
        "Only one of the two is alcohol-free, so they are not the same beer. If a strength is missing, fill it first.";

    private const string CodeElsewhere = "This beer does not have this code. The change may already be done.";

    private static Dictionary<string, object?> Replacing(NamedBeer beer, Gtin misread, Gtin right) =>
        new() { ["beer"] = Of(beer), ["misread"] = misread.Value, ["right"] = right.Value };

    private static Dictionary<string, object?> Moving(Gtin code, NamedBeer from, NamedBeer to) =>
        new() { ["code"] = code.Value, ["from"] = Of(from), ["to"] = Of(to) };

    private static Dictionary<string, object?> Merging(NamedBeer kept, NamedBeer duplicate) =>
        new() { ["kept"] = Of(kept), ["duplicate"] = Of(duplicate) };

    private static Dictionary<string, object?> Approving(Addition addition, NamedBeer beer, object? corrections = null) =>
        new() { ["additionId"] = addition.Id.Value, ["beer"] = Of(beer), ["corrections"] = corrections };

    private static object Of(NamedBeer beer) => new { id = beer.Id.Value, name = beer.Name };

    private static IEnumerable<string?> CodesIn(JsonElement repair) =>
        repair.GetProperty("codes").EnumerateArray().Select(code => code.GetString());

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

    private async Task<NamedBeer> ApprovedBeerAsync()
    {
        var beer = await NamedBeerAsync();
        var addition = await api.AddNewBeerToCheckAsync(beer.Id, await api.AddCodeAsync(beer.Id));
        await CallAsync(_claude, "approve_addition", Approving(addition, beer));
        return beer;
    }

    private async Task<NamedBeer> AddedBeerAsync()
    {
        var name = $"Bobard {Guid.CreateVersion7()}";
        var added = await CallAsync(
            _claude,
            "add_beer",
            new() { ["name"] = name, ["source"] = "https://brasserie.example/bobard" });
        return new NamedBeer(new BeerId(Read<NewBeer>(added).BeerId), name);
    }

    private Task<string?> FindNameAsync(BeerId beer) => api.InDatabaseAsync(context => context.Beers
        .Where(known => known.Id == beer)
        .Select(known => known.Name)
        .SingleOrDefaultAsync(TestContext.Current.CancellationToken));

    private Task<List<Gtin>> CodesOfAsync(BeerId beer) => api.InDatabaseAsync(context => context.BeerCodes
        .Where(code => code.BeerId == beer)
        .Select(code => code.Gtin)
        .ToListAsync(TestContext.Current.CancellationToken));

    private Task<Addition> AddCodeToCheckAsync(NamedBeer beer) =>
        AddToCheckAsync(submission => Addition.OfNewCode(submission, beer.Id));

    private Task<Addition> AddToCheckAsync(Func<Submission, Addition> describe) => api.InDatabaseAsync(async context =>
    {
        var submission = new Submission(
            await api.JoinAsync(),
            SampleCodes.Next(),
            BeerFormat.Can50,
            api.Photos.Add(SamplePhotos.Jpeg(1200, 1600)),
            TimeProvider.System.GetUtcNow());
        var addition = describe(submission);
        context.Add(addition);
        if (addition is { Kind: AdditionKind.NewCode, BeerId: { } beer })
        {
            context.Add(BeerCode.Of(addition.Gtin, beer, BeerFormat.Can50, volumeCentiliters: null));
        }

        await context.SaveChangesAsync(TestContext.Current.CancellationToken);
        return addition;
    });

    private Task<ReviewStatus> StatusOfAsync(Addition addition) => api.InDatabaseAsync(context => context.Additions
        .Where(known => known.Id == addition.Id)
        .Select(known => known.Status)
        .SingleAsync(TestContext.Current.CancellationToken));

    private Task<BeerFormat?> FormatOfAsync(Gtin code) => api.InDatabaseAsync(context => context.BeerCodes
        .Where(known => known.Gtin == code)
        .Select(known => known.Format)
        .SingleAsync(TestContext.Current.CancellationToken));

    private Task<int> CountRepairsAsync() => api.InDatabaseAsync(context =>
        context.CatalogRepairs.CountAsync(TestContext.Current.CancellationToken));

    private Task<int> AddRepairsAsync(int count, DateTimeOffset at) => api.InDatabaseAsync(async context =>
    {
        var beer = new NamedBeer(await api.AddBeerAsync(), "Bobard");
        context.AddRange(Enumerable.Range(0, count).Select(_ => CatalogRepair.Merge(beer, beer, [], at)));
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
