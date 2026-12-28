using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class SentBeerEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];
    private readonly FakeDevice _phoneOfAdrien = new();
    private readonly FakeDevice _phoneOfLucas = new();

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();

    private string Adrien => $"Adrien{_suffix}";

    private string Lucas => $"Lucas{_suffix}";

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: Adrien);
        _lucas = await api.CreateMemberClientAsync(name: Lucas, language: MemberLanguage.English);
        await api.FollowAsync(Lucas, Adrien);
        await _phoneOfAdrien.RegisterAsync(_adrien);
        await _phoneOfLucas.RegisterAsync(_lucas);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        _phoneOfAdrien.Dispose();
        _phoneOfLucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Offers_the_members_who_follow_the_sender_the_mutual_friends_first()
    {
        using var aaron = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: $"Aaron{_suffix}");
        await api.FollowAsync($"Aaron{_suffix}", Adrien);
        await api.FollowAsync(Adrien, Lucas);
        await api.FollowAsync(Adrien, PostgresApiFixture.KnownMember);

        var recipients = await ReadRecipientsAsync();

        recipients.Should().BeEquivalentTo(
            [
                new { Username = Lucas, HasBeer = false, IsSent = false },
                new { Username = $"Aaron{_suffix}", HasBeer = true, IsSent = false },
            ],
            options => options.WithStrictOrdering());
    }

    [Fact]
    public async Task Hides_the_beers_of_a_suspended_sender()
    {
        await SendAsync([Lucas]);

        await api.SuspendAsync(Adrien);

        (await ReadSentBeersAsync(_lucas)).Received.Should().BeEmpty();
        (await ReadBeerAsync(_lucas)).SentBy.Should().BeEmpty();
    }

    [Fact]
    public async Task Hides_a_suspended_friend_from_the_sender()
    {
        await SendAsync([Lucas]);
        await ScanAsync(_lucas);

        await api.SuspendAsync(Lucas);

        (await ReadSentBeersAsync(_adrien)).Tasted.Should().BeEmpty();
        (await ReadRecipientsAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Shows_and_announces_the_beer_to_the_friend()
    {
        await RateAsync(_adrien, 4.5m);

        await SendAsync([Lucas]);

        var received = (await ReadSentBeersAsync(_lucas)).Received.Should().ContainSingle().Subject;
        received.SentBy.Should().Be(
            new SentByResponse(Adrien, BadgeColor.Amber, Tier: null, Photo: null, SentWord.Loved, Rating: 4.5m));
        received.Beer.Should().BeEquivalentTo(new
        {
            Id = PostgresApiFixture.Blonde.Value,
            Name = "La Factice Blonde",
            Color = BeerColor.Blonde,
            Format = BeerFormat.Can50,
        });
        (await ReadBeerAsync(_lucas)).SentBy.Should().Equal(received.SentBy);
        (await ReadRecipientsAsync()).Should().ContainSingle().Which.IsSent.Should().BeTrue();
        var shown = _phoneOfLucas.ShownBy(api.Push).Should().ContainSingle().Subject;
        shown.GetProperty("title").GetString().Should().Be($"{Adrien} sent you a beer: La Factice Blonde");
        shown.GetProperty("tag").GetString().Should().Be($"sent-by-{Adrien}");
        shown.GetProperty("navigate").GetString()
            .Should().Be($"http://localhost:5183/app/collection/{PostgresApiFixture.Blonde.Value}");
    }

    [Fact]
    public async Task Tells_the_sender_when_the_friend_scans_the_beer()
    {
        await RateAsync(_adrien, 4.5m);
        await SendAsync([Lucas]);

        (await ScanAsync(_lucas)).SentBy.Should().ContainSingle().Which.Username.Should().Be(Adrien);
        await RateAsync(_lucas, 4m);

        (await ReadSentBeersAsync(_lucas)).Received.Should().BeEmpty();
        (await ReadSentBeersAsync(_adrien)).Tasted.Should().ContainSingle()
            .Which.Should().BeEquivalentTo(new { Username = Lucas, Rating = 4m, OwnRating = 4.5m });
        var shown = _phoneOfAdrien.ShownBy(api.Push).Should().ContainSingle().Subject;
        shown.GetProperty("title").GetString().Should().Be($"{Lucas} a goûté ta bière : La Factice Blonde");
        shown.GetProperty("navigate").GetString().Should().Be("http://localhost:5183/app/activity");
    }

    [Fact]
    public async Task Tells_the_sender_once_even_when_the_friend_scans_the_beer_anew()
    {
        await SendAsync([Lucas]);
        await ScanAsync(_lucas);
        using var removed = await _lucas.DeleteAsync(PathOf("/me/collection/{0}"), Cancelled);

        await ScanAsync(_lucas);

        _phoneOfAdrien.ShownBy(api.Push).Should().ContainSingle();
        (await ReadSentBeersAsync(_adrien)).Tasted.Should().ContainSingle();
    }

    [Fact]
    public async Task Keeps_a_name_that_nobody_checked_out_of_the_notification()
    {
        var beer = await AddUncheckedBeerAsync();

        await SendAsync([Lucas], beer: beer);

        (await ReadSentBeersAsync(_lucas)).Received.Should().ContainSingle().Which.Beer.Id.Should().Be(beer.Value);
        _phoneOfLucas.ShownBy(api.Push).Should().ContainSingle()
            .Which.GetProperty("title").GetString().Should().Be($"{Adrien} sent you a beer");
    }

    [Fact]
    public async Task Shows_a_tasting_without_any_rating()
    {
        await SendAsync([Lucas]);
        await ScanAsync(_lucas);

        (await ReadSentBeersAsync(_adrien)).Tasted.Should().ContainSingle()
            .Which.Should().BeEquivalentTo(new { Rating = (decimal?)null, OwnRating = (decimal?)null });
    }

    [Fact]
    public async Task Forgets_the_tasting_of_a_beer_that_the_friend_removed()
    {
        await SendAsync([Lucas]);
        await ScanAsync(_lucas);
        using var removed = await _lucas.DeleteAsync(PathOf("/me/collection/{0}"), Cancelled);

        (await ReadSentBeersAsync(_adrien)).Tasted.Should().BeEmpty();
        (await ReadSentBeersAsync(_lucas)).Received.Should().BeEmpty();
    }

    [Fact]
    public async Task Sends_once_when_the_member_taps_many_times()
    {
        await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => SendAsync([Lucas])));

        (await ReadSentBeersAsync(_lucas)).Received.Should().ContainSingle();
        _phoneOfLucas.ShownBy(api.Push).Should().ContainSingle();
    }

    [Fact]
    public async Task Hides_and_silences_a_sender_whom_the_friend_no_longer_follows()
    {
        await SendAsync([Lucas]);
        using var unfollowed = await _lucas.DeleteAsync(new Uri($"/me/following/{Adrien}", UriKind.Relative), Cancelled);

        (await ReadSentBeersAsync(_lucas)).Received.Should().BeEmpty();
        (await ReadBeerAsync(_lucas)).SentBy.Should().BeEmpty();
        (await ScanAsync(_lucas)).SentBy.Should().BeEmpty();
        _phoneOfAdrien.ShownBy(api.Push).Should().BeEmpty();
        (await SendAsync([Lucas], HttpStatusCode.Conflict)).Should().Be(ErrorCode.RecipientUnavailable);
    }

    [Fact]
    public async Task Clears_an_old_card_but_keeps_the_sender_on_the_beer()
    {
        await SendAsync([Lucas]);
        await AgeAsync(TimeSpan.FromDays(8));

        (await ReadSentBeersAsync(_lucas)).Received.Should().BeEmpty();
        (await ReadBeerAsync(_lucas)).SentBy.Should().ContainSingle();
    }

    [Fact]
    public async Task Stops_after_twenty_beers_in_a_day()
    {
        await api.InDatabaseAsync(async context =>
        {
            var (sender, recipient) = (await FindAsync(context, Adrien), await FindAsync(context, Lucas));
            foreach (var _ in Enumerable.Range(0, SendBeerLimit))
            {
                var beer = await api.AddBeerAsync();
                context.Add(SentBeer.Send(sender, recipient, beer, SentWord.KnowIt, TimeProvider.System.GetUtcNow()));
            }

            return await context.SaveChangesAsync(Cancelled);
        });

        (await SendAsync([Lucas], HttpStatusCode.TooManyRequests)).Should().Be(ErrorCode.TooManySentBeers);

        await AgeAsync(TimeSpan.FromDays(1));
        await SendAsync([Lucas]);
    }

    [Fact]
    public async Task Refuses_a_sending_without_anyone_or_without_the_beer()
    {
        await SendAsync([], HttpStatusCode.BadRequest);
        await SendAsync(["%"], HttpStatusCode.Conflict);
        using var lone = await _lucas.PostAsJsonAsync(
            PathOf("/me/collection/{0}/recipients"),
            new { recipients = new[] { Adrien }, word = "loved" },
            Cancelled);
        lone.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Follows_a_beer_that_is_merged_and_leaves_with_a_beer_that_is_deleted()
    {
        using var admin = await api.CreateAdminClientAsync();
        var (kept, duplicate) = await CollectTwoBeersAsync();
        await SendAsync([Lucas], beer: duplicate);
        await SendAsync([Lucas], beer: PostgresApiFixture.Blonde);

        await MergeAsync(admin, kept, duplicate);

        (await ReadSentBeersAsync(_lucas)).Received.Select(received => received.Beer.Id)
            .Should().Equal(PostgresApiFixture.Blonde.Value, kept.Value);

        using var deleted = await admin.DeleteAsync(new Uri($"/admin/beers/{kept.Value}", UriKind.Relative), Cancelled);
        deleted.EnsureSuccessStatusCode();
        (await ReadSentBeersAsync(_lucas)).Received.Should().ContainSingle();
    }

    [Fact]
    public async Task Keeps_one_sending_when_both_merged_beers_were_sent()
    {
        using var admin = await api.CreateAdminClientAsync();
        var (kept, duplicate) = await CollectTwoBeersAsync();
        await SendAsync([Lucas], beer: duplicate);
        await SendAsync([Lucas], beer: kept);

        await MergeAsync(admin, kept, duplicate);

        (await ReadSentBeersAsync(_lucas)).Received.Should().ContainSingle();
    }

    [Fact]
    public async Task Keeps_the_tasting_of_a_beer_that_is_merged_into_another_one_sent()
    {
        using var admin = await api.CreateAdminClientAsync();
        var (kept, duplicate) = await CollectTwoBeersAsync();
        await SendAsync([Lucas], beer: kept);
        await SendAsync([Lucas], beer: duplicate);
        await api.InDatabaseAsync(context => context.SentBeers
            .Where(sent => sent.BeerId == duplicate)
            .ExecuteUpdateAsync(change => change.SetProperty(sent => sent.TastedAt, sent => sent.SentAt), Cancelled));

        await MergeAsync(admin, kept, duplicate);

        var merged = await api.InDatabaseAsync(context =>
            context.SentBeers.SingleAsync(sent => sent.BeerId == kept, Cancelled));
        merged.TastedAt.Should().NotBeNull();
    }

    private const int SendBeerLimit = Application.Friends.SendBeer.DailyLimit;

    private static Uri PathOf(string path, BeerId? beer = null) =>
        new(path.Replace("{0}", (beer ?? PostgresApiFixture.Blonde).Value.ToString(), StringComparison.Ordinal), UriKind.Relative);

    private static async Task<MemberId> FindAsync(
        Infrastructure.Persistence.DecapsDbContext context,
        string name)
    {
        Username.TryCreate(name, out var username);
        return (await context.Members.SingleAsync(member => member.Username == username, Cancelled)).Id;
    }

    private async Task<(BeerId Kept, BeerId Duplicate)> CollectTwoBeersAsync()
    {
        var (kept, duplicate) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await api.CollectAsync(Adrien, [kept, duplicate]);
        return (kept, duplicate);
    }

    private async Task<BeerId> AddUncheckedBeerAsync()
    {
        var code = SampleCodes.Next();
        using var form = SampleForms.ContentOf(SampleForms.Addition(Guid.CreateVersion7(), code.Value, name: "Canular Cerise"));
        using var added = await _adrien.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);
        added.EnsureSuccessStatusCode();
        var known = await api.InDatabaseAsync(context =>
            context.BeerCodes.SingleAsync(candidate => candidate.Gtin == code, Cancelled));
        return known.BeerId.GetValueOrDefault();
    }

    private static async Task MergeAsync(HttpClient admin, BeerId kept, BeerId duplicate)
    {
        using var merged = await admin.PostAsJsonAsync(
            new Uri("/admin/beers/merge", UriKind.Relative),
            new { kept = kept.Value, duplicate = duplicate.Value },
            Cancelled);
        merged.EnsureSuccessStatusCode();
    }

    private static async Task RateAsync(HttpClient member, decimal rating)
    {
        using var rated = await member.PutAsJsonAsync(PathOf("/me/collection/{0}/rating"), new { rating }, Cancelled);
        rated.EnsureSuccessStatusCode();
    }

    private static async Task<NewBeer> ScanAsync(HttpClient member)
    {
        using var scanned = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = PostgresApiFixture.CanCode, format = (string?)null },
            Cancelled);
        return (NewBeer)(await scanned.Content.ReadFromJsonAsync<ScanResponse>(ApiJson.Options, Cancelled))!;
    }

    private static Task<SentBeersResponse> ReadSentBeersAsync(HttpClient member) =>
        member.ReadAsync<SentBeersResponse>("/me/sent-beers");

    private static Task<BeerResponse> ReadBeerAsync(HttpClient member) =>
        member.ReadAsync<BeerResponse>($"/api/beers/{PostgresApiFixture.Blonde.Value}");

    private Task<IReadOnlyList<RecipientResponse>> ReadRecipientsAsync() =>
        _adrien.ReadAsync<IReadOnlyList<RecipientResponse>>($"/me/collection/{PostgresApiFixture.Blonde.Value}/recipients");

    private Task<int> AgeAsync(TimeSpan age) => api.InDatabaseAsync(async context =>
    {
        var sender = await FindAsync(context, Adrien);
        return await context.SentBeers
            .Where(sent => sent.SenderId == sender)
            .ExecuteUpdateAsync(change => change.SetProperty(sent => sent.SentAt, sent => sent.SentAt - age), Cancelled);
    });

    private async Task<ErrorCode?> SendAsync(
        string[] recipients,
        HttpStatusCode expected = HttpStatusCode.NoContent,
        BeerId? beer = null)
    {
        using var sent = await _adrien.PostAsJsonAsync(
            PathOf("/me/collection/{0}/recipients", beer),
            new { recipients, word = "loved" },
            Cancelled);
        sent.StatusCode.Should().Be(expected);
        return sent.IsSuccessStatusCode
            ? null
            : (await sent.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, Cancelled))!.Code;
    }
}
