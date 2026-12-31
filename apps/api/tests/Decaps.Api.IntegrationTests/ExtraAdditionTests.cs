using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Additions;
using Decaps.Api.Extras;
using Decaps.Api.Reviews;
using Decaps.Application.Additions;
using Decaps.Application.Maintenance;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class ExtraAdditionTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string ExtrasPath = "/me/extras";
    private const string Citron = "Turbo Mouette Citron";

    private readonly string _code = SampleCodes.Next().Value;

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();
    private HttpClient _admin = new();

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync();
        _lucas = await api.CreateMemberClientAsync();
        _admin = await api.CreateAdminClientAsync();
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Puts_the_unknown_can_on_the_shelf_of_the_member()
    {
        using var response = await SendAsync(_adrien);

        var answer = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        answer.GetProperty("outcome").GetString().Should().Be("notABeer");
        answer.GetProperty("owned").GetProperty("extra").GetProperty("name").GetString().Should().Be(Citron);
        var owned = (await ReadShelfAsync(_adrien)).Should().ContainSingle().Which;
        owned.Extra.Should().Match<ExtraResponse>(extra =>
            extra.Name == Citron && extra.Format == BeerFormat.SlimCan25 && extra.CatalogPhoto == null);
        (await ReadPhotoAsync(_adrien, owned.Extra.OwnPhoto!)).Should().Equal(SamplePhotos.Jpeg(1200, 1600));
    }

    [Fact]
    public async Task Adds_the_can_once_when_the_phone_sends_it_twice()
    {
        using var first = await SendAsync(_adrien);
        var rated = (await ReadShelfAsync(_adrien)).Single().Extra.Id;
        using var opinion = await _adrien.PutAsJsonAsync(
            Relative($"{ExtrasPath}/{rated}"),
            new { rating = 4, liked = true },
            TestContext.Current.CancellationToken);

        using var second = await SendAsync(_adrien);

        second.StatusCode.Should().Be(HttpStatusCode.OK);
        (await ReadShelfAsync(_adrien)).Should().ContainSingle().Which.Rating.Should().Be(4);
        (await ReadQueueAsync()).Should().ContainSingle(waiting => waiting.Gtin == _code);
    }

    [Fact]
    public async Task Keeps_the_photo_of_a_member_from_the_others()
    {
        using var added = await SendAsync(_adrien);
        var photo = (await ReadShelfAsync(_adrien)).Single().Extra.OwnPhoto!;

        var scanned = await _lucas.ReadAsync<JsonElement>($"/codes/{_code}");

        scanned.GetProperty("extra").GetProperty("name").GetString().Should().Be(Citron);
        scanned.GetProperty("extra").GetProperty("ownPhoto").ValueKind.Should().Be(JsonValueKind.Null);
        using var refused = await _lucas.GetAsync(Relative(photo), TestContext.Current.CancellationToken);
        refused.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Theory]
    [InlineData("gtin", "123", "invalidGtin")]
    [InlineData("name", " ", "invalidBeerName")]
    [InlineData("format", "barrel", "unexpected")]
    public async Task Refuses_a_form_that_says_nothing_true(string field, string value, string error)
    {
        using var response = await SendAsync(_adrien, SampleForms.Extra(_code, Citron).With((field, value)));

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ErrorOfAsync(response)).Should().Be(error);
        (await ReadShelfAsync(_adrien)).Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_a_file_that_is_not_a_photo()
    {
        using var response = await SendAsync(_adrien, SampleForms.Extra(_code, Citron, photo: [1, 2, 3]));

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ErrorOfAsync(response)).Should().Be("invalidPhoto");
    }

    [Fact]
    public async Task Refuses_the_code_of_a_beer()
    {
        using var response = await SendAsync(
            _adrien,
            SampleForms.Extra(PostgresApiFixture.CanCode, Citron));

        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await ErrorOfAsync(response)).Should().Be("codeTaken");
    }

    [Fact]
    public async Task Refuses_a_beer_whose_code_becomes_a_can_at_the_same_time()
    {
        using var response = await SendDuringAsync(
            new ExtraCode(SampleCodes.Of(_code), PostgresApiFixture.Gull),
            () => SendABeerAsync(_adrien));

        var answer = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        answer.GetProperty("outcome").GetString().Should().Be("notABeer");
    }

    [Fact]
    public async Task Refuses_a_can_whose_code_becomes_a_beer_at_the_same_time()
    {
        using var response = await SendDuringAsync(
            BeerCode.Of(SampleCodes.Of(_code), PostgresApiFixture.Blonde, BeerFormat.Can50, volumeCentiliters: 50),
            () => SendAsync(_adrien));

        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await ErrorOfAsync(response)).Should().Be("codeTaken");
    }

    [Fact]
    public async Task Counts_the_can_as_the_first_addition_of_the_member()
    {
        using var added = await SendAsync(_adrien);

        var next = await _adrien.ReadAsync<JsonElement>($"/codes/{SampleCodes.Next()}");

        next.GetProperty("isFirstAddition").GetBoolean().Should().BeFalse();
    }

    [Fact]
    public async Task Shows_the_admin_the_cans_that_a_member_added()
    {
        using var added = await SendAsync(_adrien);
        var waiting = await FindInQueueAsync();
        await RejectAsync(waiting);

        var additions = await _admin.ReadAsync<MemberAdditionsResponse>(
            $"/admin/members/{await UsernameOfAsync(_adrien)}/additions");

        additions.AddedCount.Should().Be(1);
        additions.RejectedCount.Should().Be(1);
        additions.Latest.Should().ContainSingle().Which.Should().Match<MemberAdditionResponse>(addition =>
            addition.BeerName == Citron && addition.Status == ReviewStatus.Rejected && addition.Photo == waiting.Photo);
    }

    [Fact]
    public async Task Keeps_the_photo_on_the_phone_only_at_the_address_of_its_version()
    {
        using var added = await SendAsync(_adrien);
        var address = (await ReadShelfAsync(_adrien)).Single().Extra.OwnPhoto!;

        using var versioned = await _adrien.GetAsync(Relative(address), TestContext.Current.CancellationToken);
        using var bare = await _adrien.GetAsync(Relative(address.Split('?')[0]), TestContext.Current.CancellationToken);

        versioned.Headers.CacheControl!.MaxAge.Should().BePositive();
        bare.Headers.CacheControl!.NoCache.Should().BeTrue();
    }

    [Fact]
    public async Task Takes_no_beer_with_the_code_of_a_can()
    {
        using var added = await SendAsync(_adrien);

        using var response = await SendABeerAsync(_lucas);

        var answer = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        answer.GetProperty("outcome").GetString().Should().Be("notABeer");
    }

    [Fact]
    public async Task Refuses_the_can_of_a_member_who_can_no_longer_add()
    {
        await BlockAsync(await UsernameOfAsync(_adrien));

        using var response = await SendAsync(_adrien);

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await ErrorOfAsync(response)).Should().Be("additionsBlocked");
    }

    [Fact]
    public async Task Shares_the_limit_of_the_day_with_the_beers()
    {
        await FillTheDayAsync(await UsernameOfAsync(_adrien));

        using var refused = await SendAsync(_adrien);
        using var beer = await SendABeerAsync(_adrien);

        refused.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        beer.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
    }

    [Fact]
    public async Task Gives_the_admin_what_the_member_sent()
    {
        using var added = await SendAsync(_adrien);

        var waiting = await FindInQueueAsync();

        waiting.Extra.Name.Should().Be(Citron);
        waiting.Member.Should().Be(await UsernameOfAsync(_adrien));
        (await ReadPhotoAsync(_admin, waiting.Photo)).Should().Equal(SamplePhotos.Jpeg(1200, 1600));
    }

    [Fact]
    public async Task Approves_the_can_with_the_name_and_the_photo_of_the_admin()
    {
        using var added = await SendAsync(_adrien);
        var waiting = await FindInQueueAsync();
        using var form = SampleForms.ContentOf(
            SampleForms.CatalogPhoto(SamplePhotos.ExtendedWebp(120, 320), SamplePhotos.ExtendedWebp(360, 960)));
        using var photographed = await _admin.PutAsync(
            Relative($"/admin/extras/{waiting.Extra.Id}/photo"),
            form,
            TestContext.Current.CancellationToken);

        var status = await ApproveAsync(waiting, "Turbo Mouette Yuzu");

        photographed.StatusCode.Should().Be(HttpStatusCode.NoContent);
        status.Should().Be(HttpStatusCode.NoContent);
        (await ReadShelfAsync(_adrien)).Should().ContainSingle().Which.Extra.Should().Match<ExtraResponse>(extra =>
            extra.Name == "Turbo Mouette Yuzu"
            && extra.Format == BeerFormat.Can50
            && extra.CatalogPhoto != null
            && extra.OwnPhoto == null);
        (await ReadQueueAsync()).Should().NotContain(candidate => candidate.Id == waiting.Id);
    }

    [Fact]
    public async Task Asks_the_admin_for_a_real_name()
    {
        using var added = await SendAsync(_adrien);

        (await ApproveAsync(await FindInQueueAsync(), " ")).Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Decides_only_once()
    {
        using var added = await SendAsync(_adrien);
        var waiting = await FindInQueueAsync();
        await ApproveAsync(waiting, Citron);

        (await RejectAsync(waiting)).Should().Be(HttpStatusCode.NotFound);

        (await ReadShelfAsync(_adrien)).Should().ContainSingle();
    }

    [Fact]
    public async Task Takes_a_rejected_can_off_every_shelf_and_frees_its_code()
    {
        using var added = await SendAsync(_adrien);
        using var same = await SendAsync(_lucas);
        var waiting = await FindInQueueAsync();

        (await RejectAsync(waiting)).Should().Be(HttpStatusCode.NoContent);

        (await ReadShelfAsync(_adrien)).Should().BeEmpty();
        (await ReadShelfAsync(_lucas)).Should().BeEmpty();
        (await _lucas.ReadAsync<JsonElement>($"/codes/{_code}"))
            .GetProperty("outcome").GetString().Should().Be("unknownCode");
        (await ApproveAsync(waiting, Citron)).Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Erases_the_photo_of_a_rejected_can_at_night()
    {
        using var added = await SendAsync(_adrien);
        var waiting = await FindInQueueAsync();
        await RejectAsync(waiting);

        using (var scope = api.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<EraseExpired>()
                .ExecuteAsync(TestContext.Current.CancellationToken);
        }

        using var answer = await _admin.GetAsync(Relative(waiting.Photo), TestContext.Current.CancellationToken);
        answer.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Gives_a_strike_with_the_name_that_the_member_typed()
    {
        using var added = await SendAsync(_adrien);

        await RejectAsync(await FindInQueueAsync(), StrikeReason.OffensiveContent);

        var strikes = await _adrien.ReadAsync<JsonElement>("/me/strikes");
        strikes.ToString().Should().Contain(Citron);
    }

    private static Uri Relative(string path) => new(path, UriKind.Relative);

    private async Task<HttpResponseMessage> SendAsync(
        HttpClient member,
        IReadOnlyDictionary<string, object>? form = null)
    {
        using var content = SampleForms.ContentOf(form ?? SampleForms.Extra(_code, Citron));
        return await member.PostAsync(Relative(ExtrasPath), content, TestContext.Current.CancellationToken);
    }

    private async Task<HttpResponseMessage> SendABeerAsync(HttpClient member)
    {
        using var form = SampleForms.ContentOf(SampleForms.Addition(Guid.CreateVersion7(), _code, "Canular Cerise"));
        return await member.PostAsync(Relative("/codes"), form, TestContext.Current.CancellationToken);
    }

    private static Task<List<OwnedExtraResponse>> ReadShelfAsync(HttpClient member) =>
        member.ReadAsync<List<OwnedExtraResponse>>(ExtrasPath);

    private static async Task<string> UsernameOfAsync(HttpClient member) =>
        (await member.ReadAsync<JsonElement>("/me")).GetProperty("username").GetString()!;

    private static async Task<string?> ErrorOfAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken))
            .GetProperty("code").GetString();

    private static async Task<byte[]> ReadPhotoAsync(HttpClient reader, string photo) =>
        await reader.GetByteArrayAsync(Relative(photo), TestContext.Current.CancellationToken);

    private async Task<IReadOnlyList<ExtraToCheckResponse>> ReadQueueAsync() =>
        (await _admin.ReadAsync<ReviewsResponse>("/admin/reviews")).Extras;

    private async Task<ExtraToCheckResponse> FindInQueueAsync() =>
        (await ReadQueueAsync()).Single(waiting => waiting.Gtin == _code);

    private async Task<HttpStatusCode> ApproveAsync(ExtraToCheckResponse waiting, string name)
    {
        using var response = await _admin.PutAsJsonAsync(
            Relative($"/admin/extra-additions/{waiting.Id}/approval"),
            new { name, format = "can50" },
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task<HttpStatusCode> RejectAsync(ExtraToCheckResponse waiting, StrikeReason? strike = null)
    {
        using var response = await _admin.PutAsJsonAsync(
            Relative($"/admin/extra-additions/{waiting.Id}/rejection"),
            new { strike },
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task BlockAsync(string username)
    {
        using var response = await _admin.PutAsync(
            Relative($"/admin/members/{username}/addition-block"),
            content: null,
            TestContext.Current.CancellationToken);
        response.EnsureSuccessStatusCode();
    }

    private Task<int> FillTheDayAsync(string username)
    {
        Username.TryCreate(username, out var name);
        return api.InDatabaseAsync(async context =>
        {
            var member = await context.Members.SingleAsync(
                candidate => candidate.Username == name,
                TestContext.Current.CancellationToken);
            foreach (var place in Enumerable.Range(0, OpeningWeek.Raise(AdditionLimit.Daily, DateTimeOffset.UtcNow)))
            {
                context.Add(Send(member.Id, place));
            }

            return await context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
    }

    private static object Send(MemberId member, int place)
    {
        BeerName.TryCreate(Citron, out var name);
        var submission = new Submission(
            member,
            SampleCodes.Next(),
            BeerFormat.SlimCan25,
            PhotoName.Generate(),
            TimeProvider.System.GetUtcNow());
        return place % 2 == 0
            ? Addition.OfNewCode(submission, PostgresApiFixture.Blonde)
            : Domain.Extras.ExtraAddition.Of(submission, PostgresApiFixture.Gull, name);
    }

    private Task<HttpResponseMessage> SendDuringAsync(object code, Func<Task<HttpResponseMessage>> send) =>
        api.InDatabaseAsync(context => context.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            await using var transaction = await context.Database.BeginTransactionAsync(TestContext.Current.CancellationToken);
            await context.Database.ExecuteSqlAsync(
                $"SELECT pg_advisory_xact_lock(hashtextextended({_code}, 0))",
                TestContext.Current.CancellationToken);
            context.Add(code);
            await context.SaveChangesAsync(TestContext.Current.CancellationToken);

            var sending = send();
            await Task.WhenAny(sending, Task.Delay(TimeSpan.FromSeconds(1), TestContext.Current.CancellationToken));
            await transaction.CommitAsync(TestContext.Current.CancellationToken);
            return await sending;
        }));
}
