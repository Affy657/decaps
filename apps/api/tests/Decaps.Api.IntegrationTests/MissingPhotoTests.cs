using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Additions;
using Decaps.Api.Collections;
using Decaps.Api.Notifications;
using Decaps.Api.Reviews;
using Decaps.Application.Additions;
using Decaps.Application.Beers;
using Decaps.Application.Maintenance;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class MissingPhotoTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private readonly string _adrienName = $"Adrien{Guid.CreateVersion7().ToString("N")[^8..]}";
    private HttpClient _adrien = new();
    private HttpClient _lucas = new();
    private HttpClient _admin = new();
    private BeerId _beer;
    private Gtin _code;

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(name: _adrienName);
        _lucas = await api.CreateMemberClientAsync();
        _admin = await api.CreateAdminClientAsync();
        _beer = await api.AddBeerAsync();
        _code = await api.AddCodeAsync(_beer);
        await _adrien.CollectAsync(_code);
        await _lucas.CollectAsync(_code);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Asks_for_a_photo_until_a_member_sends_one()
    {
        (await ReadBeerAsync(_adrien)).MissingPhotos.Should().Equal(BeerFormat.Bottle33);

        (await SendAsync(_adrien)).Should().Be(HttpStatusCode.NoContent);

        var mine = await ReadBeerAsync(_adrien);
        mine.MissingPhotos.Should().BeEmpty();
        mine.OwnPhotos.Should().ContainSingle().Which.Format.Should().Be(BeerFormat.Bottle33);
        var theirs = await ReadBeerAsync(_lucas);
        theirs.MissingPhotos.Should().BeEmpty();
        theirs.OwnPhotos.Should().BeEmpty();
    }

    [Fact]
    public async Task Leaves_the_first_addition_of_a_member_who_only_sent_a_photo()
    {
        await SendAsync(_adrien);

        var answer = await _adrien.GetFromJsonAsync<ScanResponse>(
            new Uri($"/codes/{SampleCodes.Next()}", UriKind.Relative),
            ApiJson.Options,
            Cancelled);

        answer.Should().BeEquivalentTo(new UnknownCode(IsFirstAddition: true));
    }

    [Fact]
    public async Task Says_that_the_beer_awaits_a_photo_as_soon_as_it_is_added()
    {
        using var ines = await api.CreateMemberClientAsync();

        (await ines.CollectAsync(_code)).Beer.MissingPhotos.Should().Equal(BeerFormat.Bottle33);
    }

    [Fact]
    public async Task Asks_for_no_photo_of_a_beer_that_has_one()
    {
        await api.PhotographAsync(_beer, BeerFormat.Bottle33);

        (await ReadBeerAsync(_adrien)).MissingPhotos.Should().BeEmpty();
    }

    [Fact]
    public async Task Puts_the_photo_in_the_queue_with_its_format()
    {
        await SendAsync(_adrien);

        var waiting = await ReadWaitingAsync();

        waiting.Kind.Should().Be(AdditionKind.Photo);
        waiting.Gtin.Should().Be(_code.Value);
        waiting.Beer.Format.Should().Be(BeerFormat.Bottle33);
        waiting.Member.Should().Be(_adrienName);
        (await _adrien.ReadAsync<OwnAdditionResponse[]>("/me/additions"))
            .Should().ContainSingle().Which.Kind.Should().Be(AdditionKind.Photo);
    }

    [Fact]
    public async Task Leaves_the_code_of_a_photo_alone()
    {
        await api.InDatabaseAsync(async context =>
        {
            context.Add(BeerCode.Of(SampleCodes.SimilarTo(_code), _beer, BeerFormat.Can50, volumeCentiliters: null));
            return await context.SaveChangesAsync(Cancelled);
        });
        await SendAsync(_adrien);

        (await ReadWaitingAsync()).SimilarCode.Should().BeNull();
    }

    [Fact]
    public async Task Gives_the_experience_once_the_photo_is_approved()
    {
        var before = await ReadExperienceAsync();
        await SendAsync(_adrien);
        (await ReadExperienceAsync()).Should().Be(before);

        (await DecideAsync("approval")).Should().Be(HttpStatusCode.NoContent);

        (await ReadExperienceAsync()).Should().Be(before + CatalogHelp.PhotoExperience);
        (await ReadBeerAsync(_lucas)).MissingPhotos.Should().BeEmpty();
    }

    [Fact]
    public async Task Thanks_the_member_whose_photo_is_approved()
    {
        using var phone = new FakeDevice();
        await phone.RegisterAsync(_adrien);
        await SendAsync(_adrien);

        await DecideAsync("approval");

        await api.WaitForCalmAsync();
        phone.ShownBy(api.Push).Should().ContainSingle()
            .Which.GetProperty("title").GetString().Should().Be("Ta photo de Postiche Lune est validée, merci");
    }

    [Fact]
    public async Task Says_that_the_photo_is_in_the_catalog_when_it_is_already_cut_out()
    {
        using var phone = new FakeDevice();
        await phone.RegisterAsync(_adrien);
        await SendAsync(_adrien);
        await api.PhotographAsync(_beer, BeerFormat.Bottle33);

        await DecideAsync("approval");

        await api.WaitForCalmAsync();
        phone.ShownBy(api.Push).Should().ContainSingle()
            .Which.GetProperty("title").GetString().Should().Be("Ta photo de Postiche Lune est dans le catalogue, merci");
    }

    [Fact]
    public async Task Keeps_the_beer_and_its_code_when_the_photo_is_rejected()
    {
        await SendAsync(_adrien);

        (await DecideAsync("rejection")).Should().Be(HttpStatusCode.NoContent);

        (await api.InDatabaseAsync(context => context.BeerCodes.AnyAsync(code => code.Gtin == _code, Cancelled)))
            .Should().BeTrue();
        (await ReadBeerAsync(_adrien)).MissingPhotos.Should().Equal(BeerFormat.Bottle33);
        (await ReadBeerAsync(_lucas)).MissingPhotos.Should().Equal(BeerFormat.Bottle33);
        (await SendAsync(_adrien)).Should().Be(HttpStatusCode.NoContent);
        (await CountPhotosAsync()).Should().Be(2);
    }

    [Fact]
    public async Task Asks_everyone_for_another_photo_and_leaves_the_poor_one_to_its_author()
    {
        await SendAsync(_adrien);

        (await AskForOthersAsync()).Should().Be(CatalogChange.Done);

        var mine = await ReadBeerAsync(_adrien);
        mine.MissingPhotos.Should().Equal(BeerFormat.Bottle33);
        mine.OwnPhotos.Should().ContainSingle();
        (await ReadStatusAsync(mine.OwnPhotos[0].Address)).Should().Be(HttpStatusCode.OK);
        var theirs = await ReadBeerAsync(_lucas);
        theirs.MissingPhotos.Should().Equal(BeerFormat.Bottle33);
        theirs.OwnPhotos.Should().BeEmpty();
    }

    [Fact]
    public async Task Shows_the_photo_taken_again_and_asks_for_no_other()
    {
        await SendAsync(_adrien);
        await AskForOthersAsync();
        var poor = (await ReadBeerAsync(_adrien)).OwnPhotos[0].Address;

        (await SendAsync(_adrien)).Should().Be(HttpStatusCode.NoContent);

        var mine = await ReadBeerAsync(_adrien);
        mine.MissingPhotos.Should().BeEmpty();
        mine.OwnPhotos.Should().ContainSingle().Which.Address.Should().NotBe(poor);
        (await ReadBeerAsync(_lucas)).MissingPhotos.Should().BeEmpty();
        (await CountPhotosAsync()).Should().Be(2);
    }

    [Fact]
    public async Task Asks_its_author_for_nothing_once_another_member_sent_a_better_one()
    {
        await SendAsync(_adrien);
        await AskForOthersAsync();

        await SendAsync(_lucas);

        var mine = await ReadBeerAsync(_adrien);
        mine.MissingPhotos.Should().BeEmpty();
        mine.OwnPhotos.Should().ContainSingle();
    }

    [Fact]
    public async Task Gives_no_experience_nor_counts_a_refusal_for_a_photo_to_take_again()
    {
        var before = await ReadExperienceAsync();
        await SendAsync(_adrien);

        await AskForOthersAsync();

        (await ReadExperienceAsync()).Should().Be(before);
        (await _admin.ReadAsync<MemberAdditionsResponse>($"/admin/members/{_adrienName}/additions"))
            .RejectedCount.Should().Be(0);
        (await _admin.ReadAsync<ReviewsResponse>("/admin/reviews")).Additions
            .Should().NotContain(waiting => waiting.Beer.Id == _beer.Value);
    }

    [Fact]
    public async Task Keeps_the_file_of_a_photo_to_take_again()
    {
        await SendAsync(_adrien);
        await AskForOthersAsync();
        var kept = await api.InDatabaseAsync(context => context.Additions
            .Where(addition => addition.BeerId == _beer)
            .Select(addition => addition.Photo)
            .SingleAsync(Cancelled));

        using var scope = api.CreateScope();
        var unused = await scope.ServiceProvider.GetRequiredService<IExpiredData>()
            .ReadUnusedPhotosAsync(DateTimeOffset.UtcNow, Cancelled);

        unused.Should().NotContain(kept!.Value);
    }

    [Fact]
    public async Task Finds_no_photo_to_take_again_when_nobody_sent_one() =>
        (await AskForOthersAsync()).Should().Be(CatalogChange.NotFound);

    [Fact]
    public async Task Keeps_a_single_photo_when_the_phone_sends_it_twice()
    {
        await SendAsync(_adrien);

        (await SendAsync(_adrien)).Should().Be(HttpStatusCode.NoContent);

        (await CountPhotosAsync()).Should().Be(1);
    }

    [Fact]
    public async Task Takes_a_better_photo_of_a_beer_that_has_one_and_shows_the_same_until_ours_is_ready()
    {
        await api.PhotographAsync(_beer, BeerFormat.Bottle33);
        var before = await ReadBeerAsync(_adrien);

        (await SendAsync(_adrien)).Should().Be(HttpStatusCode.NoContent);

        (await ReadWaitingAsync()).Kind.Should().Be(AdditionKind.Photo);
        (await ReadBeerAsync(_adrien)).Should().BeEquivalentTo(before);
    }

    [Fact]
    public async Task Shows_its_author_the_better_photo_that_they_sent_last()
    {
        await SendAsync(_adrien);
        var first = (await ReadBeerAsync(_adrien)).OwnPhotos.Single().Address;

        (await SendBetterAsync(_adrien)).Should().Be(HttpStatusCode.NoContent);

        (await CountPhotosAsync()).Should().Be(2);
        (await ReadBeerAsync(_adrien)).OwnPhotos.Should().ContainSingle().Which.Address.Should().NotBe(first);
    }

    [Fact]
    public async Task Gives_the_experience_of_a_photo_once_for_each_format()
    {
        using var phone = new FakeDevice();
        await phone.RegisterAsync(_adrien);
        var before = await ReadExperienceAsync();
        await SendAsync(_adrien);
        await DecideAsync("approval");
        await SendBetterAsync(_adrien);

        await DecideAsync("approval");

        (await ReadExperienceAsync()).Should().Be(before + CatalogHelp.PhotoExperience);
        await api.WaitForCalmAsync();
        (await _adrien.ReadAsync<NotificationResponse[]>("/me/notifications"))
            .Select(received => received.EarnedExperience)
            .Should().Equal(0, CatalogHelp.PhotoExperience);
    }

    [Fact]
    public async Task Keeps_the_photo_to_check_when_its_code_is_detached()
    {
        await SendAsync(_adrien);

        using var detached = await _admin.DeleteAsync(new Uri($"/admin/codes/{_code}", UriKind.Relative), Cancelled);

        detached.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await api.InDatabaseAsync(context => context.Additions
            .Where(addition => addition.BeerId == _beer)
            .Select(addition => addition.Status)
            .SingleAsync(Cancelled))).Should().Be(ReviewStatus.ToCheck);
    }

    [Fact]
    public async Task Stops_after_the_additions_of_a_day()
    {
        Username.TryCreate(_adrienName, out var adrien);
        await api.InDatabaseAsync(async context =>
        {
            var member = await context.Members
                .Where(candidate => candidate.Username == adrien)
                .Select(candidate => candidate.Id)
                .SingleAsync(Cancelled);
            var additions = Enumerable.Range(0, OpeningWeek.Raise(AdditionLimit.Daily, DateTimeOffset.UtcNow)).Select(_ => Addition.OfNewCode(
                new Submission(member, SampleCodes.Next(), BeerFormat.Can33, PhotoName.Generate(), DateTimeOffset.UtcNow),
                PostgresApiFixture.Blonde)).ToList();
            additions.ForEach(addition => addition.Approve(DateTimeOffset.UtcNow));
            context.Additions.AddRange(additions);
            return await context.SaveChangesAsync(Cancelled);
        });

        using var response = await PutAsync(_adrien, SamplePhotos.Jpeg(1200, 1600));

        response.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await CodeOfAsync(response)).Should().Be("tooManyAdditions");
    }

    [Fact]
    public async Task Refuses_the_photo_of_a_beer_that_the_member_does_not_have()
    {
        using var ines = await api.CreateMemberClientAsync();

        (await SendAsync(ines)).Should().Be(HttpStatusCode.NotFound);
        (await CountPhotosAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Refuses_what_is_not_a_photo()
    {
        using var response = await PutAsync(_adrien, "not a photo"u8.ToArray());

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await CodeOfAsync(response)).Should().Be("invalidPhoto");
    }

    [Fact]
    public async Task Neither_asks_a_blocked_member_nor_takes_their_photo()
    {
        using var blocked = await _admin.PutAsync(
            new Uri($"/admin/members/{_adrienName}/addition-block", UriKind.Relative),
            content: null,
            Cancelled);
        blocked.EnsureSuccessStatusCode();

        (await ReadBeerAsync(_adrien)).MissingPhotos.Should().BeEmpty();
        using var response = await PutAsync(_adrien, SamplePhotos.Jpeg(1200, 1600));

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await CodeOfAsync(response)).Should().Be("additionsBlocked");
    }

    private async Task<CatalogChange> AskForOthersAsync()
    {
        using var scope = api.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<IAdditionReview>()
            .AskForOtherPhotosAsync(_beer, BeerFormat.Bottle33, Cancelled);
    }

    private async Task<HttpStatusCode> ReadStatusAsync(string address)
    {
        using var response = await _adrien.GetAsync(
            new Uri(address["/api".Length..], UriKind.Relative),
            Cancelled);
        return response.StatusCode;
    }

    private Task<int> CountPhotosAsync() => api.InDatabaseAsync(context =>
        context.Additions.CountAsync(addition => addition.BeerId == _beer, Cancelled));

    private async Task<HttpStatusCode> SendAsync(HttpClient member)
    {
        using var response = await PutAsync(member, SamplePhotos.Jpeg(1200, 1600));
        return response.StatusCode;
    }

    private async Task<HttpStatusCode> SendBetterAsync(HttpClient member)
    {
        using var response = await PutAsync(member, SamplePhotos.Jpeg(1200, 1500));
        return response.StatusCode;
    }

    private async Task<HttpResponseMessage> PutAsync(HttpClient member, byte[] photo)
    {
        using var form = SampleForms.ContentOf(SampleForms.SinglePhoto(photo));
        return await member.PutAsync(new Uri($"/me/collection/{_beer.Value}/formats/bottle33/photo", UriKind.Relative), form, Cancelled);
    }

    private static async Task<string?> CodeOfAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>(Cancelled)).GetProperty("code").GetString();

    private async Task<OwnedBeerResponse> ReadBeerAsync(HttpClient member) =>
        (await member.ReadAsync<CollectionResponse>("/me/collection")).Beers.Single(beer => beer.Id == _beer.Value);

    private async Task<int> ReadExperienceAsync() =>
        (await _adrien.ReadAsync<CollectionResponse>("/me/collection")).Progress.Experience;

    private async Task<AdditionToCheckResponse> ReadWaitingAsync() =>
        (await _admin.ReadAsync<ReviewsResponse>("/admin/reviews")).Additions.Single(waiting => waiting.Beer.Id == _beer.Value);

    private async Task<HttpStatusCode> DecideAsync(string decision)
    {
        var waiting = await ReadWaitingAsync();
        using var response = await _admin.PutAsync(
            new Uri($"/admin/additions/{waiting.Id}/{decision}", UriKind.Relative),
            content: null,
            Cancelled);
        return response.StatusCode;
    }
}
