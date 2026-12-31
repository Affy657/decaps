using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Additions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Api.Notifications;
using Decaps.Api.Photos;
using Decaps.Api.Reviews;
using Decaps.Application.Additions;
using Decaps.Application.Maintenance;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class ReviewEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly FakeDevice _phone = new();

    private HttpClient _admin = new();
    private HttpClient _lucas = new();

    public async ValueTask InitializeAsync()
    {
        _admin = await api.CreateAdminClientAsync();
        _lucas = await api.CreateMemberClientAsync();
    }

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        _lucas.Dispose();
        _phone.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Lists_what_the_members_added_from_the_oldest()
    {
        var newBeer = await AddAsync(name: "Canular Cerise");
        var newCode = await AddAsync(beer: PostgresApiFixture.Blonde);

        var queue = (await ReadQueueAsync()).Where(addition => addition.Id == newBeer.Id || addition.Id == newCode.Id).ToList();

        queue.Select(addition => addition.Kind).Should().Equal(AdditionKind.NewBeer, AdditionKind.NewCode);
        queue[0].Beer.Name.Should().Be("Canular Cerise");
        queue[0].Beer.Format.Should().Be(BeerFormat.Bottle33);
        queue[0].Gtin.Should().Be(newBeer.Gtin);
        queue[0].Member.Should().StartWith("member");
        queue[1].Beer.Name.Should().Be("La Factice Blonde");
    }

    [Fact]
    public async Task Shows_what_the_member_read_about_the_origin_of_the_beer()
    {
        var gtin = SampleCodes.Next().Value;
        using var content = SampleForms.ContentOf(
            SampleForms.Addition(Guid.CreateVersion7(), gtin, "Canular Cerise").With(("origin", " Lille ")));
        using var response = await _lucas.PostAsync(
            new Uri("/codes", UriKind.Relative),
            content,
            TestContext.Current.CancellationToken);
        var withoutOrigin = await AddAsync(name: "Canular Cerise");

        (await ReadQueueAsync()).Should().ContainSingle(addition => addition.Gtin == gtin).Which.Origin.Should().Be("Lille");
        withoutOrigin.Origin.Should().BeNull();
    }

    [Fact]
    public async Task Shows_the_checked_beers_that_look_like_a_new_one()
    {
        var known = await AddAsync(name: "Zythum Mirage");
        var added = await AddAsync(name: "Zythum Mirage Ambrée");
        added.LookAlikes.Should().BeEmpty();

        await DecideAsync(known, "approval");

        (await ReadQueueAsync()).Single(addition => addition.Id == added.Id)
            .LookAlikes.Should().ContainSingle().Which.Id.Should().Be(known.Beer.Id);
        (await AddAsync(name: "Sornette Quinquina")).LookAlikes.Should().BeEmpty();
    }

    [Fact]
    public async Task Shows_no_beer_with_alcohol_beside_one_without()
    {
        var known = await AddAsync(name: "Baliverne Givrée", gtin: "02000080000073", strength: "5.5");
        await DecideAsync(known, "approval");
        var free = await AddAsync(name: "Baliverne Givrée Sans Alcool", gtin: "02000110000073");
        free.SimilarCode!.Gtin.Should().Be(known.Gtin);
        free.LookAlikes.Should().BeEmpty();
        await DecideAsync(free, "approval");

        (await AddAsync(name: "Baliverne Givrée", strength: "0")).LookAlikes
            .Should().ContainSingle().Which.Should().Match<ReviewedBeerResponse>(
                beer => beer.Id == free.Beer.Id && beer.AlcoholFree);
        (await AddAsync(name: "Baliverne Givrée 0,0 %")).LookAlikes
            .Should().ContainSingle().Which.Id.Should().Be(free.Beer.Id);
        (await AddAsync(name: "Baliverne Givrée")).LookAlikes
            .Should().ContainSingle().Which.Id.Should().Be(known.Beer.Id);
    }

    [Fact]
    public async Task Finds_the_beer_without_alcohol_behind_many_others()
    {
        await api.InDatabaseAsync(context =>
        {
            context.Beers.AddRange(Enumerable.Range(1, 12).Select(rank => BeerWith($"Carabistouille {rank}", 5)));
            context.Beers.Add(BeerWith("Carabistouille Sans Alcool", strength: null));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });

        (await AddAsync(name: "Carabistouille 0,0 %")).LookAlikes
            .Should().ContainSingle().Which.Name.Should().Be("Carabistouille Sans Alcool");

        static Beer BeerWith(string name, decimal? strength) =>
            new() { Id = new BeerId(Guid.CreateVersion7()), Name = name, AlcoholByVolume = strength };
    }

    [Fact]
    public async Task Shows_no_beer_that_waits_further_down_the_queue()
    {
        await AddAsync(name: "Galéjade");
        await AddAsync(name: "Galéjade");
        using var scope = api.CreateScope();
        var examineAdditions = scope.ServiceProvider.GetRequiredService<ExamineAdditions>();
        var place = (await ReadQueueAsync()).ToList().FindIndex(addition => addition.Beer.Name == "Galéjade");

        var examined = await examineAdditions.ExecuteAsync(place + 1, TestContext.Current.CancellationToken);

        examined[^1].ToCheck.Beer.Name.Should().Be("Galéjade");
        examined[^1].LookAlikes.Should().BeEmpty();
    }

    [Fact]
    public async Task Shows_three_beers_that_look_alike_at_most()
    {
        foreach (var variant in new[] { "Un", "Deux", "Trois", "Quatre" })
        {
            await DecideAsync(await AddAsync(name: $"Billevesée {variant}"), "approval");
        }

        (await AddAsync(name: "Billevesée")).LookAlikes.Should().HaveCount(3);
    }

    [Fact]
    public async Task Looks_for_no_other_beer_when_only_the_code_is_new()
    {
        (await AddAsync(beer: PostgresApiFixture.Blonde)).LookAlikes.Should().BeEmpty();
    }

    [Fact]
    public async Task Shows_the_known_code_that_ends_like_a_new_one()
    {
        var known = await AddAsync(name: "Fariboles", gtin: "02000080000042");
        known.SimilarCode.Should().BeNull();
        await DecideAsync(known, "approval");

        var misread = await AddAsync(name: "Calembredaine", gtin: "02000110000042");

        misread.SimilarCode!.Gtin.Should().Be(known.Gtin);
        misread.SimilarCode.Beer!.Name.Should().Be("Fariboles");
        misread.LookAlikes.Should().ContainSingle().Which.Name.Should().Be("Fariboles");
    }

    [Fact]
    public async Task Shows_the_photo_of_an_addition()
    {
        var addition = await AddAsync(name: "Canular Cerise");

        using var photo = await _admin.GetAsync(
            new Uri(addition.Photo, UriKind.Relative),
            TestContext.Current.CancellationToken);

        photo.Content.Headers.ContentType!.MediaType.Should().Be("image/jpeg");
        (await photo.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken))
            .Should().Equal(SamplePhotos.Jpeg(1200, 1600));
    }

    [Fact]
    public async Task Gives_the_discovery_experience_once_the_beer_is_checked()
    {
        var addition = await AddAsync(name: "Canular Cerise");
        (await ExperienceAsync(_lucas)).Should().Be(10);

        (await DecideAsync(addition, "approval")).Should().Be(HttpStatusCode.NoContent);
        (await DecideAsync(addition, "approval")).Should().Be(HttpStatusCode.NoContent);

        (await ExperienceAsync(_lucas)).Should().Be(15);
        (await ReadQueueAsync()).Should().NotContain(candidate => candidate.Id == addition.Id);
        (await DecideAsync(addition, "rejection")).Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Tells_once_the_member_whose_beer_is_checked()
    {
        await _phone.RegisterAsync(_lucas);
        var addition = await AddAsync(name: "Canular Cerise");

        await DecideAsync(addition, "approval");
        await DecideAsync(addition, "approval");

        await api.WaitForCalmAsync();
        var shown = _phone.ShownBy(api.Push).Should().ContainSingle().Subject;
        shown.GetProperty("title").GetString().Should().Be("Canular Cerise est validée, merci pour ton ajout");
        shown.GetProperty("tag").GetString().Should().Be($"beer-{addition.Beer.Id}");
        shown.GetProperty("navigate").GetString()
            .Should().Be($"http://localhost:5183/app/collection/{addition.Beer.Id}");
    }

    [Fact]
    public async Task Tells_once_the_member_whose_beers_are_checked_one_after_the_other()
    {
        await _phone.RegisterAsync(_lucas);
        var (cherry, moon) = (await AddAsync(name: "Canular Cerise"), await AddAsync(name: "Postiche Lune"));

        await DecideAsync(cherry, "approval");
        await DecideAsync(moon, "approval");
        await api.WatchHealthAsync();
        _phone.ShownBy(api.Push).Should().BeEmpty();

        await api.WaitForCalmAsync();
        await api.WaitForCalmAsync();
        _phone.ShownBy(api.Push).Should().ContainSingle()
            .Which.GetProperty("title").GetString().Should().Be("2 de tes ajouts sont validés, merci");
    }

    [Fact]
    public async Task Tells_the_waiting_approvals_before_the_server_stops()
    {
        await _phone.RegisterAsync(_lucas);
        await DecideAsync(await AddAsync(name: "Canular Cerise"), "approval");

        using var scope = api.CreateScope();
        await scope.ServiceProvider.GetRequiredService<ApprovalTeller>().StopAsync(TestContext.Current.CancellationToken);

        _phone.ShownBy(api.Push).Should().ContainSingle();
    }

    [Fact]
    public async Task Tells_the_member_whose_beer_joins_one_we_already_had()
    {
        await _phone.RegisterAsync(_lucas);
        var addition = await AddAsync(name: "La Factice Blond");

        await MergeAsync(PostgresApiFixture.Blonde.Value, addition.Beer.Id);

        await api.WaitForCalmAsync();
        _phone.ShownBy(api.Push).Should().ContainSingle()
            .Which.GetProperty("title").GetString().Should().StartWith("La Factice Blonde est validée");
    }

    [Fact]
    public async Task Says_nothing_of_a_rejection_nor_of_an_old_approval()
    {
        await _phone.RegisterAsync(_lucas);
        var approved = await AddAsync(name: "Canular Cerise");
        var rejected = await AddAsync(name: "My shoe");
        await DecideAsync(rejected, "rejection");
        await api.InDatabaseAsync(context => context.Additions
            .Where(addition => addition.Id == new AdditionId(approved.Id))
            .ExecuteUpdateAsync(
                change => change
                    .SetProperty(addition => addition.Status, ReviewStatus.Approved)
                    .SetProperty(addition => addition.DecidedAt, TimeProvider.System.GetUtcNow().AddDays(-2)),
                TestContext.Current.CancellationToken));

        await DecideAsync(approved, "approval");

        await api.WaitForCalmAsync();
        _phone.ShownBy(api.Push).Should().BeEmpty();
    }

    [Fact]
    public async Task Counts_the_discoveries_in_the_level_that_the_others_see()
    {
        var addition = await AddAsync(name: "Canular Cerise");
        await DecideAsync(addition, "approval");
        await DecideAsync(await AddAsync(name: "Pipeau Pils"), "approval");
        await DecideAsync(await AddAsync(name: "Toc Toc"), "approval");

        using var profile = await _admin.GetAsync(
            new Uri($"/members/{addition.Member}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        (await profile.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken))
            .GetProperty("level").GetInt32().Should().Be(2, "three beers alone earn 30 points, 5 short of level 2");
    }

    [Fact]
    public async Task Gives_experience_for_a_new_code()
    {
        await DecideAsync(await AddAsync(beer: PostgresApiFixture.Blonde), "approval");

        (await ExperienceAsync(_lucas)).Should().Be(30);
    }

    [Fact]
    public async Task Keeps_the_experience_of_a_discovery_after_the_beer_is_removed()
    {
        var addition = await AddAsync(name: "Canular Cerise");
        await DecideAsync(addition, "approval");

        using var removal = await _lucas.DeleteAsync(
            new Uri($"/me/collection/{addition.Beer.Id}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        (await ExperienceAsync(_lucas)).Should().Be(5);
    }

    [Fact]
    public async Task Takes_a_rejected_beer_out_of_the_catalog_and_of_the_collections()
    {
        var addition = await AddAsync(name: "Canular Cerise");

        (await DecideAsync(addition, "rejection")).Should().Be(HttpStatusCode.NoContent);
        (await DecideAsync(addition, "rejection")).Should().Be(HttpStatusCode.NoContent);

        (await ReadCollectionAsync(_lucas)).Beers.Should().BeEmpty();
        (await ExperienceAsync(_lucas)).Should().Be(0);
        (await CodeExistsAsync(addition)).Should().BeFalse();
        (await FindAsync(addition)).Should().BeEquivalentTo(new { Status = ReviewStatus.Rejected, BeerId = (BeerId?)null });
        (await DecideAsync(addition, "approval")).Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Takes_a_rejected_code_out_and_leaves_the_beer()
    {
        using var other = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde);
        var addition = await AddAsync(beer: PostgresApiFixture.Blonde);
        await ScanAsync(other, addition.Gtin);

        await DecideAsync(addition, "rejection");

        (await ReadCollectionAsync(_lucas)).Beers.Should().BeEmpty();
        (await ReadCollectionAsync(other)).Beers.Should().ContainSingle()
            .Which.Formats.Should().ContainSingle().Which.Format.Should().Be(BeerFormat.Can50);
        (await CodeExistsAsync(addition)).Should().BeFalse();
    }

    [Fact]
    public async Task Leaves_alone_a_code_added_again_after_it_was_rejected()
    {
        var addition = await AddAsync(beer: PostgresApiFixture.Blonde);
        await DecideAsync(addition, "rejection");
        await AddAsync(beer: PostgresApiFixture.Blonde, gtin: addition.Gtin);

        await DecideAsync(addition, "rejection");

        (await CodeExistsAsync(addition)).Should().BeTrue();
    }

    [Fact]
    public async Task Asks_to_check_a_beer_before_it_receives_another_or_a_code()
    {
        var newBeer = await AddAsync(name: "Canular Cerise");
        var newCode = await AddAsync(beer: new BeerId(newBeer.Beer.Id));

        (await MergeAsync(newBeer.Beer.Id, PostgresApiFixture.Blonde.Value)).Should().Be(HttpStatusCode.Conflict);
        (await DecideAsync(newCode, "approval")).Should().Be(HttpStatusCode.Conflict);
        (await GiveCodeToAsync(await api.AddCodeAsync(PostgresApiFixture.Blonde), newBeer.Beer.Id))
            .Should().Be(HttpStatusCode.Conflict);
        (await GiveCodeToAsync(SampleCodes.Of(newBeer.Gtin), newBeer.Beer.Id)).Should().Be(HttpStatusCode.NoContent);
        await DecideAsync(newBeer, "approval");

        (await DecideAsync(newCode, "approval")).Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task Decides_once_when_two_decisions_cross()
    {
        var addition = await AddAsync(name: "Canular Cerise");

        var answers = await Task.WhenAll(DecideAsync(addition, "approval"), DecideAsync(addition, "rejection"));

        answers.Should().BeEquivalentTo([HttpStatusCode.NoContent, HttpStatusCode.NotFound]);
        var isApproved = (await FindAsync(addition))!.Status == ReviewStatus.Approved;
        (await CodeExistsAsync(addition)).Should().Be(isApproved);
    }

    [Fact]
    public async Task Counts_a_beer_that_we_already_had_as_a_new_code()
    {
        var addition = await AddAsync(name: "La Factice Blond");

        (await MergeAsync(PostgresApiFixture.Blonde.Value, addition.Beer.Id)).Should().Be(HttpStatusCode.NoContent);
        (await ExperienceAsync(_lucas)).Should().Be(30);
        (await ReadQueueAsync()).Should().NotContain(candidate => candidate.Id == addition.Id);
        (await ReadCollectionAsync(_lucas)).Beers.Should().ContainSingle()
            .Which.OwnPhotos.Should().ContainSingle()
            .Which.Address.Should().StartWith($"/api/me/collection/{PostgresApiFixture.Blonde.Value}/formats/bottle33/photo?version=");
    }

    [Fact]
    public async Task Rejects_the_additions_of_a_beer_that_is_deleted()
    {
        var addition = await AddAsync(name: "Canular Cerise");

        using var deletion = await _admin.DeleteAsync(
            new Uri($"/admin/beers/{addition.Beer.Id}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        (await FindAsync(addition))!.Status.Should().Be(ReviewStatus.Rejected);
    }

    [Fact]
    public async Task Shows_the_photo_of_the_back_until_the_night_that_follows_the_check()
    {
        var back = SamplePhotos.LossyWebp(900, 1600);
        var addition = await AddAsync(name: "Canular Cerise", backPhoto: back);
        var (front, stored) = await FindAsync(addition) is { Photo: { } known, BackPhoto: { } behind } ? (known, behind) : default;

        var before = await ReadPhotoAsync(addition.BackPhoto!);
        await EraseExpiredAsync();
        api.Photos.Photos.Should().ContainKeys(front, stored);
        await DecideAsync(addition, "approval");
        await EraseExpiredAsync();
        var after = await ReadPhotoAsync(addition.BackPhoto!);

        before.Should().Equal(back);
        after.Should().BeNull();
        api.Photos.Photos.Should().ContainKey(front).And.NotContainKey(stored);
        (await FindAsync(addition))!.BackPhoto.Should().BeNull();
    }

    [Fact]
    public async Task Has_no_address_for_the_back_when_the_member_skipped_it() =>
        (await AddAsync(name: "Canular Cerise")).BackPhoto.Should().BeNull();

    [Fact]
    public async Task Erases_the_photo_of_a_rejected_addition_at_night()
    {
        var addition = await AddAsync(name: "Canular Cerise");
        var photo = (await FindAsync(addition))!.Photo!.Value;
        await DecideAsync(addition, "rejection");
        api.Photos.Photos.Should().ContainKey(photo);

        await EraseExpiredAsync();

        api.Photos.Photos.Should().NotContainKey(photo);
        (await FindAsync(addition))!.Photo.Should().BeNull();
        using var answer = await _admin.GetAsync(
            new Uri(addition.Photo, UriKind.Relative),
            TestContext.Current.CancellationToken);
        answer.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Erases_at_night_the_photo_of_an_addition_whose_beer_is_deleted()
    {
        var addition = await AddAsync(name: "Canular Cerise");
        var photo = (await FindAsync(addition))!.Photo!.Value;
        await DecideAsync(addition, "approval");
        using var deletion = await _admin.DeleteAsync(
            new Uri($"/admin/beers/{addition.Beer.Id}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        await EraseExpiredAsync();

        api.Photos.Photos.Should().NotContainKey(photo);
    }

    [Fact]
    public async Task Shows_which_entries_are_used_before_a_merge()
    {
        var addition = await AddAsync(name: "Pipeau Doré");
        await ScanAsync(_lucas, addition.Gtin);
        var photo = await api.PhotographAsync(new BeerId(addition.Beer.Id));

        var entries = await _admin.GetFromJsonAsync<List<CatalogEntryResponse>>(
            new Uri("/admin/beers?search=pipeau dore", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken);

        entries.Should().ContainSingle().Which.Should().BeEquivalentTo(
            new
            {
                addition.Beer.Id,
                Name = "Pipeau Doré",
                CatalogPhoto = new CatalogPhotoResponse($"/api/photos/{photo.Value}/small", $"/api/photos/{photo.Value}/large"),
                MemberCount = 1,
                CodeCount = 1,
                ToCheck = true,
            });
    }

    private async Task<AdditionToCheckResponse> AddAsync(
        string? name = null,
        BeerId? beer = null,
        string? gtin = null,
        string strength = "",
        byte[]? backPhoto = null)
    {
        var code = gtin ?? SampleCodes.Next().Value;
        using var content = SampleForms.ContentOf(
            SampleForms.Addition(Guid.CreateVersion7(), code, name, beer?.Value, backPhoto: backPhoto)
                .With(("alcoholByVolume", strength)));
        using var response = await _lucas.PostAsync(
            new Uri("/codes", UriKind.Relative),
            content,
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        return (await ReadQueueAsync()).Single(addition => addition.Gtin == code);
    }

    private static async Task ScanAsync(HttpClient member, string gtin)
    {
        using var response = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin, format = (string?)null },
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    private async Task EraseExpiredAsync()
    {
        using var scope = api.CreateScope();
        await scope.ServiceProvider.GetRequiredService<EraseExpired>().ExecuteAsync(TestContext.Current.CancellationToken);
    }

    private async Task<byte[]?> ReadPhotoAsync(string address)
    {
        using var answer = await _admin.GetAsync(new Uri(address, UriKind.Relative), TestContext.Current.CancellationToken);
        return answer.StatusCode == HttpStatusCode.NotFound
            ? null
            : await answer.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken);
    }

    private async Task<HttpStatusCode> DecideAsync(AdditionToCheckResponse addition, string decision)
    {
        using var response = await _admin.PutAsync(
            new Uri($"/admin/additions/{addition.Id}/{decision}", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task<HttpStatusCode> GiveCodeToAsync(Gtin code, Guid beer)
    {
        using var response = await _admin.PutAsJsonAsync(
            new Uri($"/admin/codes/{code}", UriKind.Relative),
            new { beer, isPack = false, format = "can50", volumeCentiliters = 50 },
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task<HttpStatusCode> MergeAsync(Guid kept, Guid duplicate)
    {
        using var response = await _admin.PostAsJsonAsync(
            new Uri("/admin/beers/merge", UriKind.Relative),
            new { kept, duplicate },
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task<IReadOnlyList<AdditionToCheckResponse>> ReadQueueAsync()
    {
        var reviews = await _admin.GetFromJsonAsync<ReviewsResponse>(
            new Uri("/admin/reviews", UriKind.Relative),
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        return reviews!.Additions;
    }

    private static Task<CollectionResponse> ReadCollectionAsync(HttpClient member) =>
        member.ReadAsync<CollectionResponse>("/me/collection");

    private static async Task<int> ExperienceAsync(HttpClient member) =>
        (await ReadCollectionAsync(member)).Progress.Experience;

    private Task<bool> CodeExistsAsync(AdditionToCheckResponse addition) => api.InDatabaseAsync(context =>
        context.BeerCodes.AnyAsync(
            code => code.Gtin == SampleCodes.Of(addition.Gtin),
            TestContext.Current.CancellationToken));

    private Task<Addition?> FindAsync(AdditionToCheckResponse addition) => api.InDatabaseAsync(context =>
        context.Additions.SingleOrDefaultAsync(
            candidate => candidate.Id == new AdditionId(addition.Id),
            TestContext.Current.CancellationToken));
}
