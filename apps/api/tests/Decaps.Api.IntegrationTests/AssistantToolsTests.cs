using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Assistants;
using Decaps.Api.Errors;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;
using Npgsql;
using static Decaps.Api.IntegrationTests.ClaudeCalls;

namespace Decaps.Api.IntegrationTests;

public sealed class AssistantToolsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private const string Source = "https://brasserie.example/postiche";

    [Fact]
    public async Task Offers_only_what_the_admin_allowed()
    {
        await using var claude = await ConnectAsync(api);

        var tools = await claude.ListToolsAsync(cancellationToken: TestContext.Current.CancellationToken);

        tools.Select(tool => tool.Name).Should().BeEquivalentTo(
            "list_missing_data",
            "list_additions_to_check",
            "show_addition_photo",
            "search_beers",
            "list_breweries",
            "read_beer",
            "read_brewery",
            "list_written_data",
            "complete_beer",
            "complete_brewery",
            "add_brewery",
            "add_beer",
            "undo_written_data",
            "list_series",
            "add_series",
            "replace_series",
            "move_series",
            "delete_series",
            "replace_code",
            "move_code",
            "merge_beers",
            "approve_addition",
            "list_extras_to_check",
            "show_extra_photo",
            "approve_extra",
            "list_extras",
            "correct_extra",
            "open_photos_to_cut_out",
            "publish_cut_out",
            "ask_for_another_photo");
        var complete = tools.Single(tool => tool.Name == "complete_beer").JsonSchema.ToString();
        complete.Should().Contain("paleAle").And.Contain("600 characters").And.NotContain("\"complete\"");
        var place = tools.Single(tool => tool.Name == "complete_brewery").JsonSchema.ToString();
        place.Should().Contain("decimal degrees").And.NotContain("\"written\"");
        claude.ServerInstructions.Should().Contain("Never use Open Food Facts");
    }

    [Fact]
    public async Task Lists_the_blanks_it_can_fill_without_anything_about_the_members()
    {
        var beer = await api.AddBeerAsync();
        var brewery = await api.AddBreweryAsync();
        await using var claude = await ConnectAsync(api);

        var text = await CallAsync(claude, "list_missing_data");

        var missing = Read<JsonElement>(text);
        Find(missing.GetProperty("beers"), beer.Value).GetProperty("missing").EnumerateArray()
            .Select(gap => gap.GetString())
            .Should().Equal("style", "alcoholByVolume", "brewery", "story");
        Find(missing.GetProperty("breweries"), brewery.Value).GetProperty("missing").EnumerateArray()
            .Select(gap => gap.GetString())
            .Should().Equal("city", "foundedIn", "story", "coordinates");
        text.Should().NotContain("member").And.NotContain("photo");
    }

    [Fact]
    public async Task Lists_apart_what_the_members_brought_with_what_tells_it_apart()
    {
        var brewery = await api.AddBreweryAsync();
        var ofCatalog = await api.AddBeerAsync();
        var ofMember = await api.AddBeerAsync();
        var addition = await api.AddNewBeerToCheckAsync(ofMember);
        var code = await api.AddCodeAsync(ofMember);
        var pack = SampleCodes.Next();
        await api.InDatabaseAsync(context =>
        {
            context.Add(BeerCode.OfPack(pack, ofMember));
            context.Add(new BeerInfo { BeerId = ofMember, BreweryId = brewery });
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        var otherBrewery = await api.AddBreweryAsync();
        await using var claude = await ConnectAsync(api);

        var text = await CallAsync(claude, "list_missing_data", new() { ["addedByMembers"] = true });

        var missing = Read<JsonElement>(text);
        var found = Find(missing.GetProperty("beers"), ofMember.Value);
        found.GetProperty("toCheck").GetBoolean().Should().BeTrue();
        found.GetProperty("addedAt").GetDateTimeOffset()
            .Should().BeCloseTo(addition.AddedAt, TimeSpan.FromMilliseconds(1));
        IdsOf(missing.GetProperty("beers")).Should().NotContain(ofCatalog.Value);
        IdsOf(missing.GetProperty("breweries")).Should().Contain(brewery.Value).And.NotContain(otherBrewery.Value);

        var read = Read<JsonElement>(await CallAsync(claude, "read_beer", new() { ["beerId"] = ofMember.Value }));
        read.GetProperty("codes").EnumerateArray().Select(printed => printed.GetString()).Should().Equal(code.Value);
        read.GetProperty("packCodes").EnumerateArray().Select(printed => printed.GetString()).Should().Equal(pack.Value);
    }

    [Fact]
    public async Task Fills_a_beer_with_a_new_brewery_then_gives_the_blanks_back()
    {
        var beer = await api.AddBeerAsync();
        await using var claude = await ConnectAsync(api);
        var name = $"Brasserie {beer.Value}";
        var brewery = Read<NewBrewery>(await CallAsync(
            claude,
            "add_brewery",
            new() { ["name"] = name, ["country"] = "be", ["source"] = Source })).BreweryId;

        var answers = await CallAsync(claude, "complete_beer", new()
        {
            ["beerId"] = beer.Value,
            ["values"] = new
            {
                brand = new { value = "Another", source = Source },
                style = new { value = "stout", source = Source },
                alcoholByVolume = new { value = 6.5, source = "https://world.openfoodfacts.org/product/1" },
                brewery = new { breweryId = brewery, source = Source },
                story = new { french = "Née d'une blague.", english = "Born as a joke.", source = Source },
            },
        });

        Read<JsonElement>(answers).EnumerateArray().Select(answer => answer.GetProperty("answer").GetString())
            .Should().Equal("alreadyKnown", "filled", "invalidSource", "filled", "filled");
        var stored = await ReadBeerAsync(beer);
        (stored.Brand, stored.Style, stored.AlcoholByVolume).Should().Be(("Postiche", BeerStyle.Stout, null));
        var info = await ReadInfoAsync(beer);
        info!.BreweryId.Should().Be(new BreweryId(brewery));
        info.Story!.English.Value.Should().Be("Born as a joke.");

        using var admin = await api.CreateAdminClientAsync();
        var facts = (await admin.ReadAsync<AssistantResponse>("/admin/assistant")).Facts
            .Where(fact => fact.BeerId == beer.Value || fact.BreweryId == brewery)
            .ToList();
        facts.Should().HaveCount(4).And.OnlyContain(fact => fact.Source == Source && !fact.IsUndone);
        facts.Single(fact => fact.Field == CatalogField.Brewery).Value.Should().Be(name);
        facts.Single(fact => fact.Field == CatalogField.Style).Value.Should().Be("stout");
        facts.Single(fact => fact.Field == CatalogField.Story).Story!.French.Should().Be("Née d'une blague.");
        facts.Single(fact => fact.Field == CatalogField.Name).EntryName.Should().Be(name);

        var added = facts.Single(fact => fact.Field == CatalogField.Name).Id;
        (await UndoAsync(admin, added)).Should().Be((HttpStatusCode.Conflict, ErrorCode.BreweryInUse));
        foreach (var fact in facts.Where(fact => fact.Field != CatalogField.Name))
        {
            (await UndoAsync(admin, fact.Id)).Status.Should().Be(HttpStatusCode.NoContent);
        }

        (await UndoAsync(admin, added)).Status.Should().Be(HttpStatusCode.NoContent);
        (await UndoAsync(admin, added)).Status.Should().Be(HttpStatusCode.NotFound);
        (await admin.ReadAsync<AssistantResponse>("/admin/assistant")).Facts
            .Single(fact => fact.BeerId == beer.Value && fact.Field == CatalogField.Brewery)
            .Value.Should().BeNull();
        (await ReadBeerAsync(beer)).Style.Should().BeNull();
        (await ReadInfoAsync(beer)).Should().BeNull();
        (await api.InDatabaseAsync(context => context.Breweries.AnyAsync(
            known => known.Id == new BreweryId(brewery),
            TestContext.Current.CancellationToken))).Should().BeFalse();
    }

    [Fact]
    public async Task Shows_what_is_doubtful_in_the_queue_without_naming_the_member()
    {
        var known = await api.AddBeerAsync();
        var right = await api.AddCodeAsync(known);
        var added = await api.AddBeerAsync();
        var addition = await api.AddNewBeerToCheckAsync(added, SampleCodes.SimilarTo(right));
        await using var claude = await ConnectAsync(api);

        var text = await CallAsync(claude, "list_additions_to_check");

        var toCheck = Read<JsonElement>(text).EnumerateArray()
            .Single(entry => entry.GetProperty("beer").GetProperty("id").GetGuid() == added.Value);
        toCheck.GetProperty("id").GetGuid().Should().Be(addition.Id.Value);
        toCheck.GetProperty("hasPhoto").GetBoolean().Should().BeTrue();
        toCheck.GetProperty("hasBackPhoto").GetBoolean().Should().BeFalse();
        toCheck.GetProperty("kind").GetString().Should().Be("newBeer");
        toCheck.GetProperty("code").GetString().Should().Be(addition.Gtin.Value);
        toCheck.GetProperty("format").GetString().Should().Be("can50");
        IdsOf(toCheck.GetProperty("lookAlikes")).Should().Contain(known.Value).And.NotContain(added.Value);
        var similar = toCheck.GetProperty("similarCode");
        similar.GetProperty("code").GetString().Should().Be(right.Value);
        similar.GetProperty("beer").GetProperty("id").GetGuid().Should().Be(known.Value);
        text.Should().NotContain("member").And.NotContain("/photo");
    }

    [Fact]
    public async Task Shows_the_photo_of_an_addition()
    {
        var addition = await api.AddNewBeerToCheckAsync(await api.AddBeerAsync());
        await using var claude = await ConnectAsync(api);

        var shown = await claude.CallToolAsync(
            "show_addition_photo",
            new Dictionary<string, object?> { ["additionId"] = addition.Id.Value },
            cancellationToken: TestContext.Current.CancellationToken);

        var photo = shown.Content.Should().ContainSingle().Which.Should().BeOfType<ImageContentBlock>().Subject;
        photo.MimeType.Should().Be("image/jpeg");
        photo.DecodedData.ToArray().Should().Equal(SamplePhotos.Jpeg(1200, 1600));
    }

    [Fact]
    public async Task Shows_the_back_of_the_can_after_its_front()
    {
        var back = SamplePhotos.LossyWebp(900, 1600);
        var added = await api.AddBeerAsync();
        var addition = await api.AddNewBeerToCheckAsync(added, backPhoto: back);
        await using var claude = await ConnectAsync(api);

        var shown = await claude.CallToolAsync(
            "show_addition_photo",
            new Dictionary<string, object?> { ["additionId"] = addition.Id.Value },
            cancellationToken: TestContext.Current.CancellationToken);

        shown.Content.Cast<ImageContentBlock>().Select(photo => photo.MimeType).Should().Equal("image/jpeg", "image/webp");
        ((ImageContentBlock)shown.Content[1]).DecodedData.ToArray().Should().Equal(back);
        Read<JsonElement>(await CallAsync(claude, "list_additions_to_check")).EnumerateArray()
            .Single(entry => entry.GetProperty("beer").GetProperty("id").GetGuid() == added.Value)
            .GetProperty("hasBackPhoto").GetBoolean().Should().BeTrue();
    }

    [Fact]
    public async Task Refuses_the_photo_of_an_unknown_addition()
    {
        await using var claude = await ConnectAsync(api);

        await RefuseAsync(
            claude,
            "show_addition_photo",
            new() { ["additionId"] = Guid.CreateVersion7() },
            "Nothing that waits for a check has this id and a photo.");
    }

    [Theory]
    [InlineData(ReviewStatus.Approved)]
    [InlineData(ReviewStatus.Rejected)]
    public async Task Refuses_the_photo_of_an_addition_already_checked(ReviewStatus status)
    {
        var addition = await api.AddNewBeerToCheckAsync(await api.AddBeerAsync());
        await api.InDatabaseAsync(context => context.Additions
            .Where(added => added.Id == addition.Id)
            .ExecuteUpdateAsync(
                change => change.SetProperty(added => added.Status, status),
                TestContext.Current.CancellationToken));
        await using var claude = await ConnectAsync(api);

        await RefuseAsync(
            claude,
            "show_addition_photo",
            new() { ["additionId"] = addition.Id.Value },
            "Nothing that waits for a check has this id and a photo.");
    }

    [Fact]
    public async Task Adds_a_beer_then_takes_it_back()
    {
        await using var claude = await ConnectAsync(api);
        var name = $"Bobard {Guid.CreateVersion7()}";

        var beer = Read<NewBeer>(await CallAsync(claude, "add_beer", NewBeerOf(name))).BeerId;

        var details = Read<JsonElement>(await CallAsync(claude, "read_beer", new() { ["beerId"] = beer }));
        details.GetProperty("name").GetString().Should().Be(name);
        details.GetProperty("known").GetProperty("color").GetString().Should().Be("Amber");
        var written = details.GetProperty("written").EnumerateArray().ToList();
        written.Select(fact => fact.GetProperty("field").GetString())
            .Should().BeEquivalentTo("name", "brand", "variant", "color");
        written.Should().OnlyContain(fact => fact.GetProperty("source").GetString() == Source);
        await RefuseAsync(claude, "add_beer", NewBeerOf(name.ToUpperInvariant()), "The catalog already has a beer with this name.");

        var fact = new Dictionary<string, object?>
        {
            ["factId"] = written.Single(filled => filled.GetProperty("field").GetString() == "name").GetProperty("factId").GetGuid(),
        };
        await CallAsync(claude, "complete_beer", new()
        {
            ["beerId"] = beer,
            ["values"] = new
            {
                story = new { french = "Née d'une blague.", english = "Born as a joke.", source = Source },
            },
        });
        (await CallAsync(claude, "undo_written_data", fact)).Should().Be("Done.");
        await RefuseAsync(claude, "read_beer", new() { ["beerId"] = beer }, "No beer has this id.");
        await RefuseAsync(claude, "undo_written_data", fact, "No written value has this factId.");
    }

    [Fact]
    public async Task Adds_a_beer_that_only_has_a_name()
    {
        await using var claude = await ConnectAsync(api);
        var name = $"Bobard {Guid.CreateVersion7()}";

        var beer = Read<NewBeer>(await CallAsync(
            claude,
            "add_beer",
            new() { ["name"] = name, ["source"] = Source })).BeerId;

        var stored = await ReadBeerAsync(new BeerId(beer));
        (stored.Name, stored.Brand, stored.Variant, stored.Color).Should().Be((name, null, null, null));
        stored.IsWrittenAhead.Should().BeTrue();
    }

    [Theory]
    [InlineData("code")]
    [InlineData("addition")]
    [InlineData("collection")]
    [InlineData("claim")]
    [InlineData("change")]
    [InlineData("sent")]
    public async Task Keeps_an_added_beer_that_the_app_uses(string trace)
    {
        await using var claude = await ConnectAsync(api);
        var (beer, name) = await AddBeerAsync(claude);
        Task leavingATrace = trace switch
        {
            "code" => api.AddCodeAsync(beer),
            "addition" => api.AddAdditionAsync(beer),
            "collection" => CollectAsync(beer),
            "claim" => api.AddClaimAsync(beer),
            "change" => api.AddChangeRequestAsync(beer),
            _ => SendAsync(beer),
        };
        await leavingATrace;

        await RefuseAsync(
            claude,
            "undo_written_data",
            new() { ["factId"] = name.Value },
            "The app already uses this beer, so it stays.");
        using var admin = await api.CreateAdminClientAsync();
        (await UndoAsync(admin, name.Value)).Should().Be((HttpStatusCode.Conflict, ErrorCode.BeerInUse));
        (await ReadBeerAsync(beer)).Id.Should().Be(beer);
    }

    [Fact]
    public async Task Keeps_an_added_beer_that_a_member_sends_at_the_same_time()
    {
        await using var claude = await ConnectAsync(api);
        var (beer, name) = await AddBeerAsync(claude);
        var sender = await SendAsync(await api.AddBeerAsync());

        await ActDuringAsync(
            "UPDATE sent_beers SET beer_id = $1 WHERE sender_id = $2",
            (beer.Value, sender.Value),
            () => RefuseAsync(
                claude,
                "undo_written_data",
                new() { ["factId"] = name.Value },
                "The app already uses this beer, so it stays."));

        (await api.InDatabaseAsync(context => context.SentBeers.CountAsync(
            sent => sent.BeerId == beer,
            TestContext.Current.CancellationToken))).Should().Be(1);
    }

    [Fact]
    public async Task Fills_a_brewery_and_reads_what_it_wrote()
    {
        var brewery = await api.AddBreweryAsync();
        await using var claude = await ConnectAsync(api);
        var filled = new Dictionary<string, object?>
        {
            ["breweryId"] = brewery.Value,
            ["values"] = new
            {
                city = new { value = "Lille", source = Source },
                foundedIn = new { value = 1857, source = Source },
            },
        };

        await CallAsync(claude, "complete_brewery", filled);

        var details = Read<JsonElement>(await CallAsync(claude, "read_brewery", new() { ["breweryId"] = brewery.Value }));
        details.GetProperty("country").GetString().Should().Be("be");
        details.GetProperty("known").GetProperty("foundedIn").GetString().Should().Be("1857");
        var city = details.GetProperty("written").EnumerateArray()
            .Single(written => written.GetProperty("field").GetString() == "city");
        var fact = new Dictionary<string, object?> { ["factId"] = city.GetProperty("factId").GetGuid() };
        (await CallAsync(claude, "undo_written_data", fact)).Should().Be("Done.");

        (await CallAsync(claude, "complete_brewery", filled)).Should().Contain("undoneBefore").And.Contain("alreadyKnown");
        (await CallAsync(claude, "list_written_data")).Should().Contain(Source);
        (await CallAsync(claude, "list_breweries")).Should().Contain("1857").And.NotContain("Lille");
    }

    [Fact]
    public async Task Places_a_brewery_on_the_map_then_takes_it_back()
    {
        var brewery = await api.AddBreweryAsync();
        await using var claude = await ConnectAsync(api);
        var id = new Dictionary<string, object?> { ["breweryId"] = brewery.Value };

        (await PlaceAsync(claude, brewery, 91m, 3.06m)).Should().Contain("invalidValue");
        (await PlaceAsync(claude, brewery, 50.63m, -3.06m)).Should().Contain("filled");

        var details = Read<JsonElement>(await CallAsync(claude, "read_brewery", id));
        details.GetProperty("known").GetProperty("coordinates").GetString().Should().Be("50.63, -3.06");
        var written = details.GetProperty("written").EnumerateArray().Single();
        (await CallAsync(
            claude,
            "undo_written_data",
            new() { ["factId"] = written.GetProperty("factId").GetGuid() })).Should().Be("Done.");

        (await PlaceAsync(claude, brewery, 50.63m, -3.06m)).Should().Contain("undoneBefore");
        (await PlaceAsync(claude, brewery, 50.6m, 3.1m)).Should().Contain("filled");
        (await PlaceAsync(claude, brewery, 48.8m, 2.3m)).Should().Contain("alreadyKnown");
    }

    [Fact]
    public async Task Finds_and_reads_a_beer()
    {
        await using var claude = await ConnectAsync(api);

        (await CallAsync(claude, "search_beers", new() { ["words"] = "Factice" }))
            .Should().Contain(PostgresApiFixture.Blonde.Value.ToString());
        var details = Read<JsonElement>(await CallAsync(
            claude,
            "read_beer",
            new() { ["beerId"] = PostgresApiFixture.Blonde.Value }));

        details.GetProperty("name").GetString().Should().Be("La Factice Blonde");
        details.GetProperty("known").GetProperty("alcoholByVolume").GetString().Should().Be("6.6");
        details.GetProperty("written").GetArrayLength().Should().Be(0);
    }

    [Fact]
    public async Task Says_what_is_wrong_with_a_call()
    {
        await using var claude = await ConnectAsync(api);
        var known = $"Brasserie {(await api.AddBreweryAsync()).Value}";
        var unknown = Guid.CreateVersion7();
        var city = new { value = "Lille", source = Source };

        await RefuseAsync(claude, "read_beer", new() { ["beerId"] = unknown }, "No beer has this id.");
        await RefuseAsync(claude, "read_brewery", new() { ["breweryId"] = unknown }, "No brewery has this id.");
        await RefuseAsync(claude, "search_beers", new() { ["words"] = " " }, "Type one word at least.");
        await RefuseAsync(claude, "complete_beer", new() { ["beerId"] = unknown, ["values"] = new { } }, "Give one value at least.");
        await RefuseAsync(claude, "complete_brewery", new() { ["breweryId"] = unknown, ["values"] = new { city } }, "Nothing in the catalog has this id.");
        await RefuseAsync(claude, "undo_written_data", new() { ["factId"] = unknown }, "No written value has this factId.");
        await RefuseAsync(claude, "add_brewery", NewBreweryOf(known.ToUpperInvariant(), Source), "The catalog already has a brewery with this name.");
        await RefuseAsync(claude, "add_brewery", NewBreweryOf("Postiche", "my memory"), "This source is not an address that can be used.");
        await RefuseAsync(claude, "add_brewery", NewBreweryOf(" ", Source), "This name is not valid.");
        await RefuseAsync(claude, "add_beer", NewBeerOf(" "), "This name is not valid.");
        await RefuseAsync(claude, "add_beer", NewBeerOf("Bobard", "my memory"), "This source is not an address that can be used.");
        await RefuseAsync(claude, "add_beer", NewBeerOf("Bobard", brand: " "), "The brand or the variant is not valid.");
    }

    [Fact]
    public async Task Refuses_a_brewery_that_does_not_exist()
    {
        var beer = await api.AddBeerAsync();
        await using var claude = await ConnectAsync(api);

        var answers = await CallAsync(claude, "complete_beer", new()
        {
            ["beerId"] = beer.Value,
            ["values"] = new
            {
                brewery = new { breweryId = Guid.CreateVersion7(), source = Source },
            },
        });

        answers.Should().Contain("unknownBrewery");
        (await ReadInfoAsync(beer)).Should().BeNull();
    }

    [Fact]
    public async Task Leaves_what_the_admin_corrected_since()
    {
        var beer = await api.AddBeerAsync();
        var fact = await api.FillAsync(beer);
        await api.InDatabaseAsync(context => context.Beers
            .Where(known => known.Id == beer)
            .ExecuteUpdateAsync(
                change => change.SetProperty(known => known.Style, BeerStyle.Sour),
                TestContext.Current.CancellationToken));
        using var admin = await api.CreateAdminClientAsync();

        (await UndoAsync(admin, fact.Value)).Should().Be((HttpStatusCode.Conflict, ErrorCode.FactChangedSince));

        await using var claude = await ConnectAsync(api);
        await RefuseAsync(claude, "undo_written_data", new() { ["factId"] = fact.Value }, "The value was corrected since, so it stays.");
        (await ReadBeerAsync(beer)).Style.Should().Be(BeerStyle.Sour);
    }

    [Fact]
    public async Task Lists_what_it_wrote_page_by_page()
    {
        var beer = await api.AddBeerAsync();
        await api.InDatabaseAsync(async context =>
        {
            context.AddRange(Enumerable.Range(0, 101).Select(minute => CatalogFact.Of(
                new EntryId.OfBeer(beer),
                CatalogField.Brand,
                $"Brand {minute}",
                Source,
                DateTimeOffset.UnixEpoch.AddMinutes(minute))));
            return await context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        using var admin = await api.CreateAdminClientAsync();
        var first = await admin.ReadAsync<AssistantResponse>("/admin/assistant");
        var both = await admin.ReadAsync<AssistantResponse>("/admin/assistant?pages=2");
        await using var claude = await ConnectAsync(api);

        var second = Read<JsonElement>(await CallAsync(claude, "list_written_data", new() { ["page"] = 2 }));

        first.Facts.Should().HaveCount(100);
        first.FactCount.Should().BeGreaterThan(100);
        both.Facts.Should().HaveCount(Math.Min(first.FactCount, 200));
        both.Facts.Take(100).Select(fact => fact.Id).Should().Equal(first.Facts.Select(fact => fact.Id));
        second.GetProperty("count").GetInt32().Should().Be(first.FactCount);
        second.GetProperty("latest").EnumerateArray().Select(fact => fact.GetProperty("written").GetProperty("factId").GetGuid())
            .Should().Equal(both.Facts.Skip(100).Select(fact => fact.Id));
    }

    [Fact]
    public async Task Keeps_what_the_admin_writes_at_the_same_time()
    {
        var beer = await api.AddBeerAsync();
        var (first, brewery) = (await api.AddBreweryAsync(), await api.AddBreweryAsync());
        await using var claude = await ConnectAsync(api);
        await CallAsync(claude, "complete_beer", new()
        {
            ["beerId"] = beer.Value,
            ["values"] = new
            {
                brewery = new { breweryId = first.Value, source = Source },
            },
        });

        await ActDuringAsync(
            "UPDATE beer_infos SET brewery_id = $1 WHERE beer_id = $2",
            (brewery.Value, beer.Value),
            async () => (await CallAsync(claude, "complete_beer", new()
            {
                ["beerId"] = beer.Value,
                ["values"] = new
                {
                    story = new { french = "Née d'une blague.", english = "Born as a joke.", source = Source },
                },
            })).Should().Contain("filled"));

        var info = await ReadInfoAsync(beer);
        info!.BreweryId.Should().Be(brewery);
        info.Story.Should().NotBeNull();
    }

    [Fact]
    public async Task Remembers_what_was_taken_back_from_a_merged_beer()
    {
        var kept = await api.AddBeerAsync();
        var duplicate = await api.AddBeerAsync();
        var fact = await api.FillAsync(duplicate);
        using var admin = await api.CreateAdminClientAsync();
        (await UndoAsync(admin, fact.Value)).Status.Should().Be(HttpStatusCode.NoContent);

        await admin.MergeAsync(kept, duplicate);

        (await api.InDatabaseAsync(context => context.CatalogFacts
            .SingleAsync(known => known.Id == fact, TestContext.Current.CancellationToken))).BeerId.Should().Be(kept);
    }

    [Fact]
    public async Task Keeps_the_sources_of_what_a_merge_keeps()
    {
        var kept = await api.AddBeerAsync();
        var duplicate = await api.AddBeerAsync();
        await api.FillAsync(duplicate);
        await using (var claude = await ConnectAsync(api))
        {
            await CallAsync(claude, "complete_beer", new()
            {
                ["beerId"] = duplicate.Value,
                ["values"] = new
                {
                    story = new { french = "Née d'une blague.", english = "Born as a joke.", source = Source },
                },
            });
        }

        using var admin = await api.CreateAdminClientAsync();
        await admin.MergeAsync(kept, duplicate);

        var facts = await api.InDatabaseAsync(context => context.CatalogFacts
            .Where(fact => fact.BeerId == kept || fact.BeerId == duplicate)
            .ToListAsync(TestContext.Current.CancellationToken));
        facts.Should().ContainSingle().Which.Field.Should().Be(CatalogField.Story);
    }

    private static Task<string> PlaceAsync(McpClient claude, BreweryId brewery, decimal latitude, decimal longitude) =>
        CallAsync(claude, "complete_brewery", new()
        {
            ["breweryId"] = brewery.Value,
            ["values"] = new { coordinates = new { latitude, longitude, source = Source } },
        });

    private static Dictionary<string, object?> NewBreweryOf(string name, string source) =>
        new() { ["name"] = name, ["country"] = "be", ["source"] = source };

    private static Dictionary<string, object?> NewBeerOf(
        string name,
        string source = Source,
        string brand = "Bobard") => new()
        {
            ["name"] = name,
            ["brand"] = brand,
            ["variant"] = "Ambrée",
            ["color"] = "amber",
            ["source"] = source,
        };

    private static JsonElement Find(JsonElement entries, Guid id) =>
        entries.EnumerateArray().Single(entry => entry.GetProperty("id").GetGuid() == id);

    private static IEnumerable<Guid> IdsOf(JsonElement entries) =>
        entries.EnumerateArray().Select(entry => entry.GetProperty("id").GetGuid());

    private static async Task<(HttpStatusCode Status, ErrorCode? Code)> UndoAsync(HttpClient admin, Guid fact)
    {
        using var answer = await admin.DeleteAsync(
            new Uri($"/admin/assistant/facts/{fact}", UriKind.Relative),
            TestContext.Current.CancellationToken);
        var problem = answer.IsSuccessStatusCode
            ? null
            : JsonSerializer.Deserialize<ApiProblem>(
                await answer.Content.ReadAsStringAsync(TestContext.Current.CancellationToken),
                ApiJson.Options);
        return (answer.StatusCode, problem?.Code);
    }

    private Task<Beer> ReadBeerAsync(BeerId beer) => api.InDatabaseAsync(context =>
        context.Beers.AsNoTracking().SingleAsync(known => known.Id == beer, TestContext.Current.CancellationToken));

    private Task<BeerInfo?> ReadInfoAsync(BeerId beer) => api.InDatabaseAsync(context =>
        context.BeerInfos.AsNoTracking().SingleOrDefaultAsync(info => info.BeerId == beer, TestContext.Current.CancellationToken));

    private async Task<(BeerId Beer, FactId Name)> AddBeerAsync(McpClient claude)
    {
        var added = await CallAsync(claude, "add_beer", NewBeerOf($"Bobard {Guid.CreateVersion7()}"));
        var beer = new BeerId(Read<NewBeer>(added).BeerId);
        var name = await api.InDatabaseAsync(context => context.CatalogFacts.SingleAsync(
            fact => fact.BeerId == beer && fact.Field == CatalogField.Name,
            TestContext.Current.CancellationToken));
        return (beer, name.Id);
    }

    private async Task<int> CollectAsync(BeerId beer)
    {
        var member = await api.JoinAsync();
        var scan = new BeerScan(
            new ScanId(Guid.CreateVersion7()),
            SampleCodes.Next(),
            BeerFormat.Can50,
            TimeProvider.System.GetUtcNow());
        return await SaveAsync(CollectedBeer.Uncap(member, beer, scan));
    }

    private async Task<MemberId> SendAsync(BeerId beer)
    {
        var sender = await api.JoinAsync();
        var recipient = await api.JoinAsync();
        await SaveAsync(SentBeer.Send(sender, recipient, beer, SentWord.Loved, TimeProvider.System.GetUtcNow()));
        return sender;
    }

    private async Task ActDuringAsync(string write, (Guid Value, Guid Row) changed, Func<Task> act)
    {
        await using var other = new NpgsqlConnection(
            await api.InDatabaseAsync(context => Task.FromResult(context.Database.GetConnectionString())));
        await other.OpenAsync(TestContext.Current.CancellationToken);
        await using var writing = await other.BeginTransactionAsync(TestContext.Current.CancellationToken);
        await using var command = new NpgsqlCommand(write, other, writing)
        {
            Parameters = { new() { Value = changed.Value }, new() { Value = changed.Row } },
        };
        await command.ExecuteNonQueryAsync(TestContext.Current.CancellationToken);
        var acting = act();
        await api.WaitForABlockedRequestAsync();
        await writing.CommitAsync(TestContext.Current.CancellationToken);
        await acting;
    }

    private Task<int> SaveAsync(object entity) => api.InDatabaseAsync(context =>
    {
        context.Add(entity);
        return context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });
}
