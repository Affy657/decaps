using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Api.Reviews;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class CorrectionEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _lucasName = $"Lucas{Guid.CreateVersion7().ToString("N")[^8..]}";

    private HttpClient _admin = new();
    private HttpClient _lucas = new();
    private BeerId _wrong;
    private BeerId _right;
    private Gtin _code;

    public async ValueTask InitializeAsync()
    {
        _admin = await api.CreateAdminClientAsync();
        _lucas = await api.CreateMemberClientAsync(name: _lucasName);
        _wrong = await api.AddBeerAsync();
        _right = await api.AddBeerAsync();
        _code = SampleCodes.Next();
        await api.InDatabaseAsync(context =>
        {
            context.BeerCodes.Add(BeerCode.Of(_code, _wrong, BeerFormat.Can50, 50));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        await ScanAsync(_lucas);
    }

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Corrects_the_collection_of_the_member_at_once_and_the_code_after_the_check()
    {
        using var other = await api.CreateMemberClientAsync();

        (await ClaimAsync(_right)).Should().Be(HttpStatusCode.NoContent);
        await ScanAsync(_lucas);
        await ScanAsync(other);

        (await BeersOfAsync(_lucas)).Should().Equal(_right.Value);
        (await BeersOfAsync(other)).Should().Equal(_wrong.Value);
        (await BeerOfTheCodeAsync()).Should().Be(_wrong);

        var claim = await ReadClaimAsync();
        claim!.Disputed.Id.Should().Be(_wrong.Value);
        claim.Right!.Id.Should().Be(_right.Value);
        (await DecideAsync($"claims/{claim.Id}/approval")).Should().Be(HttpStatusCode.NoContent);
        (await DecideAsync($"claims/{claim.Id}/approval")).Should().Be(HttpStatusCode.NoContent);

        (await BeerOfTheCodeAsync()).Should().Be(_right);
        (await ReadClaimAsync()).Should().BeNull();
        (await ExperienceAsync()).Should().Be(30);
    }

    [Fact]
    public async Task Leaves_the_code_when_the_claim_is_rejected()
    {
        await ClaimAsync(_right);
        var claim = await ReadClaimAsync();

        (await DecideAsync($"claims/{claim!.Id}/rejection")).Should().Be(HttpStatusCode.NoContent);
        (await DecideAsync($"claims/{claim.Id}/approval")).Should().Be(HttpStatusCode.NotFound);

        (await BeerOfTheCodeAsync()).Should().Be(_wrong);
        (await ExperienceAsync()).Should().Be(25);
    }

    [Fact]
    public async Task Keeps_the_last_claim_of_a_member()
    {
        var third = await api.AddBeerAsync();
        await ClaimAsync(third);
        await ClaimAsync(_right);

        (await ReadClaimAsync())!.Right!.Id.Should().Be(_right.Value);
        (await BeersOfAsync(_lucas)).Should().Equal(_right.Value);
    }

    [Fact]
    public async Task Lets_a_member_take_a_claim_back()
    {
        await ClaimAsync(_right);

        (await ClaimAsync(_wrong)).Should().Be(HttpStatusCode.NoContent);

        (await ReadClaimAsync()).Should().BeNull();
        (await BeersOfAsync(_lucas)).Should().Equal(_wrong.Value);
    }

    [Fact]
    public async Task Joins_the_beer_that_the_member_already_has()
    {
        await api.InDatabaseAsync(context =>
        {
            context.BeerCodes.Add(BeerCode.Of(SampleCodes.Of("02000000000930"), _right, BeerFormat.Can33, 33));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        await ScanAsync(_lucas, "02000000000930");

        await ClaimAsync(_right);
        await ClaimAsync(_right);

        (await ReadCollectionAsync(_lucas)).Beers.Should().ContainSingle()
            .Which.Formats.Select(format => format.Format).Should().BeEquivalentTo([BeerFormat.Can33, BeerFormat.Can50]);
    }

    [Fact]
    public async Task Leaves_the_right_beer_as_it_was_when_the_claim_is_taken_back()
    {
        var own = SampleCodes.Next();
        await api.InDatabaseAsync(context =>
        {
            context.BeerCodes.Add(BeerCode.Of(own, _right, BeerFormat.Can50, 50));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        await ScanAsync(_lucas, own.Value);

        (await ClaimAsync(_right)).Should().Be(HttpStatusCode.NoContent);
        (await BeersOfAsync(_lucas)).Should().Equal(_right.Value);
        (await ClaimAsync(_wrong)).Should().Be(HttpStatusCode.NoContent);

        (await BeersOfAsync(_lucas)).Should().Equal(_right.Value);
        (await ReadClaimAsync()).Should().BeNull();
    }

    [Fact]
    public async Task Gathers_a_code_that_filled_two_beers()
    {
        await ClaimAsync(await api.AddBeerAsync());
        await SendClaimAsync(new { name = "Canular Cerise" });
        await ScanAsync(_lucas);
        (await BeersOfAsync(_lucas)).Should().HaveCount(2);

        await ClaimAsync(_right);

        (await BeersOfAsync(_lucas)).Should().Equal(_right.Value);
    }

    [Fact]
    public async Task Adds_the_right_beer_when_another_code_had_filled_the_disputed_one()
    {
        var member = await ScanTwoCodesOfTheWrongBeerAsync();

        (await SendClaimAsync(new { beerId = _right.Value }, member)).Should().Be(HttpStatusCode.NoContent);
        await ScanAsync(member);

        (await ReadCollectionAsync(member)).Beers
            .Select(beer => (beer.Id, beer.Formats.Single().Format))
            .Should().BeEquivalentTo([(_wrong.Value, BeerFormat.Can50), (_right.Value, BeerFormat.Can50)]);
    }

    [Fact]
    public async Task Takes_a_name_when_another_code_had_filled_the_disputed_beer()
    {
        var member = await ScanTwoCodesOfTheWrongBeerAsync();

        (await SendClaimAsync(new { name = "Canular Cerise" }, member)).Should().Be(HttpStatusCode.NoContent);

        (await BeersOfAsync(member)).Should().Equal(_wrong.Value);
    }

    [Fact]
    public async Task Moves_the_beer_of_the_member_once_the_code_of_a_typed_name_is_corrected()
    {
        await SendClaimAsync(new { name = "Canular Cerise" });
        var claim = await ReadClaimAsync();
        (await GiveCodeToAsync(_right)).Should().Be(HttpStatusCode.NoContent);

        (await DecideAsync($"claims/{claim!.Id}/approval")).Should().Be(HttpStatusCode.NoContent);

        (await BeersOfAsync(_lucas)).Should().Equal(_right.Value);
    }

    [Fact]
    public async Task Follows_the_right_beer_when_it_joins_another()
    {
        var duplicate = await api.AddBeerAsync();
        await ClaimAsync(duplicate);

        await MergeAsync(duplicate, kept: _right);

        (await ReadClaimAsync())!.Right!.Id.Should().Be(_right.Value);
    }

    [Fact]
    public async Task Settles_a_claim_between_two_beers_that_become_one()
    {
        await ClaimAsync(_right);

        await MergeAsync(duplicate: _right, kept: _wrong);

        (await StatusOfTheClaimAsync()).Should().Be(ReviewStatus.Approved);
        (await BeersOfAsync(_lucas)).Should().Equal(_wrong.Value);
    }

    [Fact]
    public async Task Approves_only_what_the_admin_saw()
    {
        await SuggestAsync(_wrong, "color", "amber");
        await ClaimAsync(_right);
        var change = (await ReadChangesAsync(_wrong)).Single();
        var claim = await ReadClaimAsync();

        await SuggestAsync(_wrong, "name", "Something else");
        await ClaimAsync(await api.AddBeerAsync());

        (await ApproveAsync(change, BeerField.Color)).Should().Be(HttpStatusCode.NotFound);
        (await DecideAsync($"claims/{claim!.Id}/approval")).Should().Be(HttpStatusCode.NotFound);
        (await FindBeerAsync(_wrong))!.Name.Should().Be("Postiche Lune");
        (await BeerOfTheCodeAsync()).Should().Be(_wrong);
    }

    [Fact]
    public async Task Leaves_no_change_behind_when_it_crosses_a_deletion()
    {
        for (var round = 0; round < 20; round++)
        {
            var beer = await api.AddBeerAsync();

            await Task.WhenAll(SuggestAsync(beer, "color", "amber"), DeleteBeerAsync(beer));
        }

        (await api.InDatabaseAsync(context => context.ChangeRequests.CountAsync(
            request => request.BeerId == null && request.Status == ReviewStatus.ToCheck,
            TestContext.Current.CancellationToken))).Should().Be(0);
    }

    [Fact]
    public async Task Takes_a_name_when_the_right_beer_is_not_in_the_catalog()
    {
        (await SendClaimAsync(new { name = "Canular Cerise" })).Should().Be(HttpStatusCode.NoContent);

        var claim = await ReadClaimAsync();
        claim!.Name.Should().Be("Canular Cerise");
        claim.Right.Should().BeNull();
        (await DecideAsync($"claims/{claim.Id}/approval")).Should().Be(HttpStatusCode.NoContent);
        (await BeerOfTheCodeAsync()).Should().Be(_wrong);
        (await ExperienceAsync()).Should().Be(50);
    }

    [Fact]
    public async Task Refuses_a_claim_that_makes_no_sense()
    {
        using var stranger = await api.CreateMemberClientAsync();

        (await SendClaimAsync(new { })).Should().Be(HttpStatusCode.BadRequest);
        (await SendClaimAsync(new { beerId = _right.Value, name = "Pipeau" })).Should().Be(HttpStatusCode.BadRequest);
        (await ClaimAsync(new BeerId(Guid.CreateVersion7()))).Should().Be(HttpStatusCode.NotFound);
        (await SendClaimAsync(new { beerId = _right.Value }, stranger)).Should().Be(HttpStatusCode.NotFound);
        (await ReadClaimAsync()).Should().BeNull();
    }

    [Fact]
    public async Task Rejects_the_claims_of_a_beer_or_a_code_that_is_deleted()
    {
        await ClaimAsync(_right);

        await DeleteBeerAsync(_wrong);

        (await StatusOfTheClaimAsync()).Should().Be(ReviewStatus.Rejected);
        (await BeersOfAsync(_lucas)).Should().Equal(_right.Value);
    }

    [Fact]
    public async Task Rejects_the_claims_for_a_beer_that_is_deleted()
    {
        await ClaimAsync(_right);

        await DeleteBeerAsync(_right);

        (await StatusOfTheClaimAsync()).Should().Be(ReviewStatus.Rejected);
    }

    [Fact]
    public async Task Changes_the_beer_once_the_admin_agrees()
    {
        (await SuggestAsync(_wrong, "color", "blonde")).Should().Be(HttpStatusCode.NoContent);
        (await SuggestAsync(_wrong, "color", "amber")).Should().Be(HttpStatusCode.NoContent);

        var change = (await ReadChangesAsync(_wrong)).Should().ContainSingle().Subject;
        change.Beer.Color.Should().Be(BeerColor.Brown);
        change.Corrections.Should().Equal(new SuggestedCorrectionResponse(BeerField.Color, "amber"));
        (await ApproveAsync(change, BeerField.Color)).Should().Be(HttpStatusCode.NoContent);
        (await ApproveAsync(change, BeerField.Color)).Should().Be(HttpStatusCode.NoContent);

        (await FindBeerAsync(_wrong))!.Color.Should().Be(BeerColor.Amber);
        (await ExperienceAsync()).Should().Be(50);
    }

    [Fact]
    public async Task Joins_the_open_changes_of_a_member_into_one_that_rewards_each_fact()
    {
        (await SuggestAsync(_wrong, ("color", "amber"), ("variant", "Rousse"))).Should().Be(HttpStatusCode.NoContent);
        (await SuggestAsync(_wrong, ("alcoholByVolume", "6.5"), ("color", "red"))).Should().Be(HttpStatusCode.NoContent);
        (await SuggestAsync(_wrong, "name", "Postiche Rousse")).Should().Be(HttpStatusCode.NoContent);

        var change = (await ReadChangesAsync(_wrong)).Should().ContainSingle().Subject;
        change.Corrections.Should().Equal(
            new SuggestedCorrectionResponse(BeerField.Name, "Postiche Rousse"),
            new SuggestedCorrectionResponse(BeerField.Variant, "Rousse"),
            new SuggestedCorrectionResponse(BeerField.Color, "red"),
            new SuggestedCorrectionResponse(BeerField.AlcoholByVolume, "6.5"));
        (await ApproveAsync(change, [.. change.Corrections.Select(correction => correction.Field)]))
            .Should().Be(HttpStatusCode.NoContent);

        (await FindBeerAsync(_wrong)).Should().BeEquivalentTo(new
        {
            Name = "Postiche Rousse",
            Variant = "Rousse",
            Color = BeerColor.Red,
            AlcoholByVolume = 6.5m,
        });
        (await ExperienceAsync()).Should().Be(65);
    }

    [Fact]
    public async Task Keeps_every_change_that_a_member_sends_at_the_same_time()
    {
        await Task.WhenAll(
            SuggestAsync(_wrong, "name", "Postiche Rousse"),
            SuggestAsync(_wrong, "color", "red"),
            SuggestAsync(_wrong, "alcoholByVolume", "6.5"));

        (await ReadChangesAsync(_wrong)).Should().ContainSingle().Which.Corrections.Should().Equal(
            new SuggestedCorrectionResponse(BeerField.Name, "Postiche Rousse"),
            new SuggestedCorrectionResponse(BeerField.Color, "red"),
            new SuggestedCorrectionResponse(BeerField.AlcoholByVolume, "6.5"));
    }

    [Fact]
    public async Task Changes_only_what_the_admin_accepts()
    {
        await SuggestAsync(_wrong, ("name", "Rousse"), ("color", "red"), ("alcoholByVolume", "6.5"));
        var change = (await ReadChangesAsync(_wrong)).Single();

        (await ApproveAsync(change)).Should().Be(HttpStatusCode.NotFound);
        (await ApproveAsync(change, BeerField.Color, BeerField.Style)).Should().Be(HttpStatusCode.NotFound);
        (await ApproveAsync(change, BeerField.Color, BeerField.AlcoholByVolume)).Should().Be(HttpStatusCode.NoContent);

        (await FindBeerAsync(_wrong)).Should().BeEquivalentTo(new
        {
            Name = "Postiche Lune",
            Color = BeerColor.Red,
            AlcoholByVolume = 6.5m,
        });
        (await ReadChangesAsync(_wrong)).Should().BeEmpty();
        (await ExperienceAsync()).Should().Be(55);
    }

    [Fact]
    public async Task Rewards_a_fact_only_once_for_the_same_member()
    {
        await SuggestAsync(_wrong, "alcoholByVolume", "6.5");
        await ApproveAsync((await ReadChangesAsync(_wrong)).Single(), BeerField.AlcoholByVolume);
        await SuggestAsync(_wrong, "alcoholByVolume", "7");
        await ApproveAsync((await ReadChangesAsync(_wrong)).Single(), BeerField.AlcoholByVolume);

        (await FindBeerAsync(_wrong))!.AlcoholByVolume.Should().Be(7m);
        (await ExperienceAsync()).Should().Be(50);
    }

    [Fact]
    public async Task Rewards_a_fact_only_once_among_the_members_who_sent_it()
    {
        using var emma = await api.CreateMemberClientAsync();
        await emma.SuggestAsync(_wrong, BeerField.AlcoholByVolume, "6.5");
        await SuggestAsync(_wrong, "alcoholByVolume", "6.5");
        var changes = await ReadChangesAsync(_wrong);

        foreach (var change in changes)
        {
            await ApproveAsync(change, BeerField.AlcoholByVolume);
        }

        (await ReadCollectionAsync(emma)).Progress.Experience.Should().Be(5);
        (await ExperienceAsync()).Should().Be(45);
    }

    [Fact]
    public async Task Keeps_the_experience_of_a_change_approved_by_an_earlier_version()
    {
        await SuggestAsync(_wrong, ("color", "red"), ("alcoholByVolume", "6.5"));
        await api.InDatabaseAsync(context => context.Database.ExecuteSqlAsync(
            $"UPDATE change_requests SET status = 'Approved', decided_at = now() WHERE beer_id = {_wrong.Value}",
            TestContext.Current.CancellationToken));

        (await ExperienceAsync()).Should().Be(50);
    }

    [Fact]
    public async Task Thanks_once_the_member_whose_change_is_approved()
    {
        using var phone = new FakeDevice();
        await phone.RegisterAsync(_lucas);
        await SuggestAsync(_wrong, "alcoholByVolume", "6.5");
        var change = (await ReadChangesAsync(_wrong)).Single();

        await ApproveAsync(change, BeerField.AlcoholByVolume);
        await ApproveAsync(change, BeerField.AlcoholByVolume);

        var shown = phone.ShownBy(api.Push).Should().ContainSingle().Subject;
        shown.GetProperty("title").GetString()
            .Should().Be("Ton info sur Postiche Lune est sur sa fiche, merci");
        shown.GetProperty("navigate").GetString().Should().EndWith($"/app/collection/{_wrong.Value}");
    }

    [Fact]
    public async Task Reads_a_change_written_by_the_version_that_only_knew_one_field()
    {
        await api.InDatabaseAsync(context => context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO change_requests (id, beer_id, field, value, requested_at, status)
            VALUES ({Guid.CreateVersion7()}, {_wrong.Value}, 'Color', 'amber', now(), 'ToCheck')
            """,
            TestContext.Current.CancellationToken));

        (await ReadChangesAsync(_wrong)).Should().ContainSingle()
            .Which.Corrections.Should().Equal(new SuggestedCorrectionResponse(BeerField.Color, "amber"));
    }

    [Fact]
    public async Task Leaves_the_beer_when_the_change_is_rejected()
    {
        await SuggestAsync(_wrong, "alcoholByVolume", "6.5");
        var change = (await ReadChangesAsync(_wrong)).Single();

        (await DecideAsync($"change-requests/{change.Id}/rejection")).Should().Be(HttpStatusCode.NoContent);

        (await FindBeerAsync(_wrong))!.AlcoholByVolume.Should().BeNull();
        (await ExperienceAsync()).Should().Be(45);
    }

    [Fact]
    public async Task Refuses_a_change_that_makes_no_sense()
    {
        (await SuggestAsync(_wrong, "color", "purple")).Should().Be(HttpStatusCode.BadRequest);
        (await SuggestAsync(_wrong, "price", "2")).Should().Be(HttpStatusCode.BadRequest);
        (await SuggestAsync(_wrong)).Should().Be(HttpStatusCode.BadRequest);
        (await SendCorrectionsAsync(_wrong, [null])).Should().Be(HttpStatusCode.BadRequest);
        (await SuggestAsync(_wrong, ("color", "amber"), ("color", "red"))).Should().Be(HttpStatusCode.BadRequest);
        (await SuggestAsync(_wrong, ("color", "amber"), ("name", "?"))).Should().Be(HttpStatusCode.BadRequest);
        (await SuggestAsync(new BeerId(Guid.CreateVersion7()), "color", "amber")).Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Keeps_one_open_change_per_member_when_two_beers_are_merged()
    {
        var alone = await api.AddBeerAsync();
        await SuggestAsync(_wrong, "color", "amber");
        await SuggestAsync(_right, ("color", "red"), ("style", "ipa"));
        await SuggestAsync(alone, "alcoholByVolume", "6.5");
        await ClaimAsync(alone);

        await MergeAsync(_right, _wrong);
        await MergeAsync(alone, _wrong);

        (await ReadChangesAsync(_wrong)).Should().ContainSingle().Which.Corrections.Should().Equal(
            new SuggestedCorrectionResponse(BeerField.Style, "ipa"),
            new SuggestedCorrectionResponse(BeerField.Color, "amber"),
            new SuggestedCorrectionResponse(BeerField.AlcoholByVolume, "6.5"));
        (await ReadClaimAsync()).Should().BeNull("the code already gives the beer that both became");
    }

    [Fact]
    public async Task Keeps_the_changes_of_the_members_who_left_when_two_beers_are_merged()
    {
        await SuggestAsLeavingMemberAsync(_wrong, "amber");
        await SuggestAsLeavingMemberAsync(_right, "red");

        await MergeAsync(_right, _wrong);

        (await ReadChangesAsync(_wrong)).SelectMany(change => change.Corrections)
            .Select(correction => correction.Value).Should().BeEquivalentTo("amber", "red");
    }

    [Fact]
    public async Task Takes_no_correction_from_a_member_whose_additions_are_blocked()
    {
        using var blocked = await _admin.PutAsync(
            new Uri($"/admin/members/{_lucasName}/addition-block", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        blocked.EnsureSuccessStatusCode();

        (await SuggestAsync(_wrong, "color", "amber")).Should().Be(HttpStatusCode.Forbidden);
        (await ClaimAsync(_right)).Should().Be(HttpStatusCode.Forbidden);

        (await ReadChangesAsync(_wrong)).Should().BeEmpty();
        (await ReadClaimAsync()).Should().BeNull();
        (await BeersOfAsync(_lucas)).Should().Equal(_wrong.Value);
    }

    [Fact]
    public async Task Stops_after_fifty_corrections_in_a_day()
    {
        await SuggestAsync(_right, "color", "amber");
        await FillTheDayAsync(CorrectionLimit.Daily - 2, TimeSpan.Zero);
        await FillTheDayAsync(CorrectionLimit.Daily, TimeSpan.FromDays(1));

        (await ClaimAsync(_right)).Should().Be(HttpStatusCode.NoContent);
        (await SuggestAsync(_wrong, "color", "amber")).Should().Be(HttpStatusCode.TooManyRequests);

        (await SuggestAsync(_right, "color", "red")).Should().Be(HttpStatusCode.NoContent);
        (await ClaimAsync(await api.AddBeerAsync())).Should().Be(HttpStatusCode.NoContent);
        (await ReadChangesAsync(_wrong)).Should().BeEmpty();
    }

    [Fact]
    public async Task Counts_the_corrections_that_a_member_sends_at_the_same_time()
    {
        await FillTheDayAsync(CorrectionLimit.Daily - 1, TimeSpan.Zero);

        var answers = await Task.WhenAll(
            SuggestAsync(_wrong, "color", "amber"),
            SuggestAsync(_right, "color", "amber"),
            ClaimAsync(_right));

        answers.Should().ContainSingle(answer => answer == HttpStatusCode.NoContent)
            .And.Subject.Count(answer => answer == HttpStatusCode.TooManyRequests).Should().Be(2);
    }

    private Task<int> FillTheDayAsync(int count, TimeSpan ago) =>
        api.InDatabaseAsync(async context =>
        {
            Username.TryCreate(_lucasName, out var name);
            var lucas = await context.Members
                .Where(member => member.Username == name)
                .Select(member => member.Id)
                .SingleAsync(TestContext.Current.CancellationToken);
            var corrections = BeerCorrections.TryCreate([BeerCorrection.TryCreate(BeerField.Color, "amber")]);
            var at = TimeProvider.System.GetUtcNow() - ago;
            foreach (var request in Enumerable.Range(0, count).Select(_ => ChangeRequest.Open(lucas, _right, corrections!, at)))
            {
                request.Reject(at);
                context.ChangeRequests.Add(request);
            }

            return await context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });

    private async Task SuggestAsLeavingMemberAsync(BeerId beer, string color)
    {
        using var member = await api.CreateMemberClientAsync();
        using var suggested = await member.PostAsJsonAsync(
            new Uri($"/beers/{beer.Value}/change-requests", UriKind.Relative),
            new { corrections = new[] { new { field = "color", value = color } } },
            TestContext.Current.CancellationToken);
        suggested.EnsureSuccessStatusCode();
        using var left = await member.DeleteAsync(new Uri("/me", UriKind.Relative), TestContext.Current.CancellationToken);
        left.EnsureSuccessStatusCode();
    }

    private async Task MergeAsync(BeerId duplicate, BeerId kept)
    {
        using var response = await _admin.PostAsJsonAsync(
            new Uri("/admin/beers/merge", UriKind.Relative),
            new { kept = kept.Value, duplicate = duplicate.Value },
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task DeleteBeerAsync(BeerId beer)
    {
        using var response = await _admin.DeleteAsync(
            new Uri($"/admin/beers/{beer.Value}", UriKind.Relative),
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task<HttpClient> ScanTwoCodesOfTheWrongBeerAsync()
    {
        var other = SampleCodes.Next();
        await api.InDatabaseAsync(context =>
        {
            context.BeerCodes.Add(BeerCode.Of(other, _wrong, BeerFormat.Can50, 50));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        var member = await api.CreateMemberClientAsync();
        await ScanAsync(member, other.Value);
        await ScanAsync(member);
        return member;
    }

    private async Task<HttpStatusCode> GiveCodeToAsync(BeerId beer)
    {
        using var response = await _admin.PutAsJsonAsync(
            new Uri($"/admin/codes/{_code}", UriKind.Relative),
            new { beer = beer.Value, isPack = false, format = "can50", volumeCentiliters = 50 },
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task ScanAsync(HttpClient member, string? gtin = null)
    {
        using var response = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = gtin ?? _code.Value, format = (string?)null },
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    private Task<HttpStatusCode> ClaimAsync(BeerId right) => SendClaimAsync(new { beerId = right.Value });

    private async Task<HttpStatusCode> SendClaimAsync(object body, HttpClient? member = null)
    {
        using var response = await (member ?? _lucas).PostAsJsonAsync(
            new Uri($"/codes/{_code}/claims", UriKind.Relative),
            body,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private Task<HttpStatusCode> SuggestAsync(BeerId beer, string field, string value) =>
        SuggestAsync(beer, (field, value));

    private Task<HttpStatusCode> SuggestAsync(BeerId beer, params (string Field, string Value)[] corrections) =>
        SendCorrectionsAsync(beer, corrections.Select(correction => new { correction.Field, correction.Value }));

    private async Task<HttpStatusCode> SendCorrectionsAsync(BeerId beer, IEnumerable<object?> corrections)
    {
        using var response = await _lucas.PostAsJsonAsync(
            new Uri($"/beers/{beer.Value}/change-requests", UriKind.Relative),
            new { corrections },
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task<HttpStatusCode> ApproveAsync(ChangeToCheckResponse change, params BeerField[] fields)
    {
        using var response = await _admin.PutAsJsonAsync(
            new Uri($"/admin/change-requests/{change.Id}/approval", UriKind.Relative),
            new { fields },
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task<HttpStatusCode> DecideAsync(string decision)
    {
        using var response = await _admin.PutAsync(
            new Uri($"/admin/{decision}", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private Task<ReviewsResponse> ReadReviewsAsync() => _admin.ReadAsync<ReviewsResponse>("/admin/reviews");

    private async Task<ClaimToCheckResponse?> ReadClaimAsync() =>
        (await ReadReviewsAsync()).Claims.SingleOrDefault(claim => claim.Gtin == _code.Value);

    private async Task<IEnumerable<ChangeToCheckResponse>> ReadChangesAsync(BeerId beer) =>
        (await ReadReviewsAsync()).ChangeRequests.Where(change => change.Beer.Id == beer.Value);

    private static Task<CollectionResponse> ReadCollectionAsync(HttpClient member) =>
        member.ReadAsync<CollectionResponse>("/me/collection");

    private static async Task<IEnumerable<Guid>> BeersOfAsync(HttpClient member) =>
        (await ReadCollectionAsync(member)).Beers.Select(beer => beer.Id);

    private async Task<int> ExperienceAsync() => (await ReadCollectionAsync(_lucas)).Progress.Experience;

    private Task<BeerId?> BeerOfTheCodeAsync() => api.InDatabaseAsync(context =>
        context.BeerCodes
            .Where(code => code.Gtin == _code)
            .Select(code => code.BeerId)
            .SingleAsync(TestContext.Current.CancellationToken));

    private Task<Beer?> FindBeerAsync(BeerId id) => api.InDatabaseAsync(context =>
        context.Beers.SingleOrDefaultAsync(beer => beer.Id == id, TestContext.Current.CancellationToken));

    private Task<ReviewStatus> StatusOfTheClaimAsync() => api.InDatabaseAsync(context =>
        context.CodeClaims
            .Where(claim => claim.Gtin == _code)
            .Select(claim => claim.Status)
            .SingleAsync(TestContext.Current.CancellationToken));
}
