using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Tests;

namespace Decaps.Api.IntegrationTests;

public sealed class FriendEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();

    private string Adrien => $"Adrien{_suffix}";

    private string Lucas => $"Éluc{_suffix}";

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(name: Adrien);
        _lucas = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: Lucas);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Finds_a_member_by_the_beginning_of_the_username_without_accents_nor_case()
    {
        (await ReadMembersAsync(_adrien, $"/members?username=ELUC{_suffix[..4]}"))
            .Should().ContainEquivalentOf(new MemberSummaryResponse(Lucas, BadgeColor.Amber, Tier: null, Photo: null, BeerCount: 1, Followed: false));
    }

    [Theory]
    [InlineData("")]
    [InlineData("?username=")]
    [InlineData("?username=e")]
    [InlineData("?username=%25%25")]
    [InlineData("?username=e_uc")]
    [InlineData("?username=nobody")]
    public async Task Finds_nobody_for_a_name_that_no_member_starts_with(string search)
    {
        (await ReadMembersAsync(_adrien, $"/members{search}")).Should().BeEmpty();
    }

    [Fact]
    public async Task Leaves_yourself_out_of_the_search()
    {
        (await ReadMembersAsync(_adrien, $"/members?username={Adrien}")).Should().BeEmpty();
        (await ReadMembersAsync(_lucas, $"/members?username={Adrien}")).Should().ContainSingle();
    }

    [Fact]
    public async Task Follows_and_unfollows_without_being_followed_back()
    {
        await FollowAsync(Lucas);
        await FollowAsync(Lucas.ToUpperInvariant());

        (await ReadMembersAsync(_adrien, "/me/following")).Should().ContainSingle()
            .Which.Should().Be(new MemberSummaryResponse(Lucas, BadgeColor.Amber, Tier: null, Photo: null, BeerCount: 1, Followed: true));
        (await ReadMembersAsync(_adrien, "/me/followers")).Should().BeEmpty();
        (await ReadMembersAsync(_lucas, "/me/following")).Should().BeEmpty();
        (await ReadMembersAsync(_lucas, "/me/followers")).Should().ContainSingle()
            .Which.Should().Be(new MemberSummaryResponse(Adrien, BadgeColor.Amber, Tier: null, Photo: null, BeerCount: 0, Followed: false));

        await SendAsync(HttpMethod.Delete, Lucas, HttpStatusCode.NoContent);
        await SendAsync(HttpMethod.Delete, Lucas, HttpStatusCode.NoContent);

        (await ReadMembersAsync(_adrien, "/me/following")).Should().BeEmpty();
        (await ReadMembersAsync(_lucas, "/me/followers")).Should().BeEmpty();
    }

    [Fact]
    public async Task Follows_once_when_the_member_taps_many_times()
    {
        await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => FollowAsync(Lucas)));

        (await ReadMembersAsync(_lucas, "/me/followers")).Should().ContainSingle();
    }

    [Fact]
    public async Task Refuses_to_follow_yourself_or_someone_who_does_not_exist()
    {
        (await SendAsync(HttpMethod.Put, Adrien, HttpStatusCode.BadRequest)).Should().Be(ErrorCode.CannotFollowYourself);
        (await SendAsync(HttpMethod.Put, "nobody", HttpStatusCode.NotFound)).Should().Be(ErrorCode.UnknownMember);
        (await SendAsync(HttpMethod.Put, "%25", HttpStatusCode.NotFound)).Should().Be(ErrorCode.UnknownMember);
        (await SendAsync(HttpMethod.Delete, "nobody", HttpStatusCode.NotFound)).Should().Be(ErrorCode.UnknownMember);
    }

    [Fact]
    public async Task Puts_the_biggest_collection_first_among_the_followed_members()
    {
        var newcomer = $"Aaron{_suffix}";
        using var aaron = await api.CreateMemberClientAsync(name: newcomer);
        await FollowAsync(newcomer);
        await FollowAsync(Lucas);

        (await ReadMembersAsync(_adrien, "/me/following")).Select(member => member.Username)
            .Should().Equal(Lucas, newcomer);
    }

    [Fact]
    public async Task Shows_the_statistics_of_a_member_but_not_the_collection()
    {
        await FollowAsync(Lucas);
        await RateAsync(4.5m);

        var profile = await ReadAsync<MemberProfileResponse>(_adrien, $"/members/{Lucas.ToUpperInvariant()}");

        profile.Should().BeEquivalentTo(new
        {
            Username = Lucas,
            BadgeColor = BadgeColor.Amber,
            Followed = true,
            BeerCount = 1,
            Colors = new[] { new ColorCountResponse(BeerColor.Blonde, 1) },
            FormatCount = 1,
            AverageRating = 4.5m,
            Level = 1,
        });
    }

    [Fact]
    public async Task Shows_the_collection_of_a_member_with_their_ratings_the_latest_beer_first()
    {
        await RateAsync(4.5m);
        await _lucas.ScanAsync(PostgresApiFixture.KnownCode, "bottle33");
        await AddToCatalogAsync(_lucas, SampleCodes.Next());

        var beers = await ReadAsync<MemberBeerResponse[]>(_adrien, $"/members/{Lucas}/collection");

        beers.Should().HaveCount(2);
        beers[0].Should().BeEquivalentTo(new { Name = (string?)null, Rating = (decimal?)null });
        beers[1].Should().BeEquivalentTo(new { Id = PostgresApiFixture.Blonde.Value, Rating = 4.5m });
        beers[1].Formats.Select(format => format.Format).Should().Equal(BeerFormat.Can50, BeerFormat.Bottle33);
    }

    [Fact]
    public async Task Keeps_the_hearts_and_the_own_photos_of_a_member_out_of_their_collection()
    {
        await AddToCatalogAsync(_lucas, SampleCodes.Next());

        var beers = await ReadAsync<JsonElement[]>(_adrien, $"/members/{Lucas}/collection");

        beers.Should().HaveCount(2).And.OnlyContain(beer => !HasField(beer, "liked") && !HasField(beer, "photo"));
    }

    [Fact]
    public async Task Keeps_the_codes_that_a_member_can_correct_out_of_their_collection()
    {
        await AddToCatalogAsync(_lucas, SampleCodes.Next());

        var beers = await ReadAsync<JsonElement[]>(_adrien, $"/members/{Lucas}/collection");

        beers.SelectMany(beer => beer.GetProperty("formats").EnumerateArray())
            .Should().NotBeEmpty().And.OnlyContain(format => !HasField(format, "correctableCode"));
    }

    [Fact]
    public async Task Leaves_the_removed_beers_out_of_the_collection_of_a_member()
    {
        await RemoveAsync();

        (await ReadAsync<MemberBeerResponse[]>(_adrien, $"/members/{Lucas}/collection")).Should().BeEmpty();
    }

    [Fact]
    public async Task Counts_the_beers_that_you_and_the_member_both_have_whatever_the_format()
    {
        await AddToCatalogAsync(_adrien, SampleCodes.Next());
        (await ReadCommonBeerCountAsync()).Should().Be(0);

        await _adrien.ScanAsync(PostgresApiFixture.KnownCode, "bottle33");
        (await ReadCommonBeerCountAsync()).Should().Be(1);

        await RemoveAsync();
        (await ReadCommonBeerCountAsync()).Should().Be(0);
    }

    [Theory]
    [InlineData("nobody")]
    [InlineData("%25")]
    [InlineData("nobody/collection")]
    [InlineData("%25/collection")]
    public async Task Says_when_a_member_does_not_exist(string address)
    {
        using var response = await _adrien.GetAsync(
            new Uri($"/members/{address}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await ReadCodeAsync(response)).Should().Be(ErrorCode.UnknownMember);
    }

    [Fact]
    public async Task Ranks_yourself_among_the_followed_members_by_number_of_beers()
    {
        (await ReadAsync<PileResponse[]>(_adrien, "/me/leaderboard")).Should().ContainSingle()
            .Which.Should().BeEquivalentTo(new { Username = Adrien, IsYou = true, BeerCount = 0 });

        await FollowAsync(Lucas);

        (await ReadAsync<PileResponse[]>(_adrien, "/me/leaderboard")).Should().BeEquivalentTo(
            [
                new PileResponse(Lucas, BadgeColor.Amber, Tier: null, Photo: null, IsYou: false, 1, [new ColorCountResponse(BeerColor.Blonde, 1)], new ScoresResponse(1, 1, 1, 0, 0, 0, 1, 0)),
                new PileResponse(Adrien, BadgeColor.Amber, Tier: null, Photo: null, IsYou: true, 0, [], new ScoresResponse(0, 0, 0, 0, 0, 0, 0, 0)),
            ],
            options => options.WithStrictOrdering());
    }

    [Fact]
    public async Task Shows_the_tier_of_a_member_wherever_the_badge_appears()
    {
        await FollowAsync(Lucas);
        await FollowAsync(Adrien, _lucas);
        var beer = await api.AddBeerAsync();
        await api.CollectAsync(Lucas, [beer, await api.AddBeerAsync("Leurre"), await api.AddBeerAsync("Canular")]);

        (await ReadMembersAsync(_adrien, $"/members?username={Lucas}")).Should().ContainSingle()
            .Which.Tier.Should().Be(Tier.Copper);
        (await ReadMembersAsync(_adrien, "/me/following")).Should().ContainSingle()
            .Which.Tier.Should().Be(Tier.Copper);
        (await ReadMembersAsync(_adrien, "/me/followers")).Should().ContainSingle()
            .Which.Tier.Should().Be(Tier.Copper);
        (await ReadAsync<PileResponse[]>(_adrien, "/me/leaderboard")).Select(pile => (pile.Username, pile.Tier))
            .Should().Equal((Lucas, Tier.Copper), (Adrien, null));
        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed")).Select(added => added.Tier)
            .Should().HaveCount(4).And.OnlyContain(tier => tier == Tier.Copper);
        (await ReadAsync<BeerResponse>(_adrien, $"/api/beers/{beer.Value}")).Friends.Should().ContainSingle()
            .Which.Tier.Should().Be(Tier.Copper);
        (await ReadAsync<MemberProfileResponse>(_adrien, $"/members/{Lucas}")).Tier.Should().Be(Tier.Copper);
        (await ReadAsync<PublicProfileResponse>(_adrien, $"/profiles/{Lucas}")).Tier.Should().Be(Tier.Copper);
    }

    [Fact]
    public async Task Counts_a_brand_once_whatever_its_capital_letters()
    {
        await api.CollectAsync(
            Lucas,
            [
                await api.AddBeerAsync("Postiche"),
                await api.AddBeerAsync("POSTICHE"),
                await api.AddBeerAsync("postiche"),
                await api.AddBeerAsync("Leurre"),
                await api.AddBeerAsync("Leurre"),
                await api.AddBeerAsync("Leurre"),
                await api.AddBeerAsync("Leurre"),
                await api.AddBeerAsync("Canular"),
            ]);

        (await ReadAsync<MemberProfileResponse>(_adrien, $"/members/{Lucas}")).Should().BeEquivalentTo(
            new { BeerCount = 9, FormatCount = 9, Level = 3 },
            "125 points are 5 short of level 4, which one more brand would give");
    }

    [Fact]
    public async Task Ignores_accents_to_order_members_with_as_many_beers()
    {
        var accented = $"Éa{_suffix}";
        var last = $"Zed{_suffix}";
        using var accentedMember = await api.CreateMemberClientAsync(name: accented);
        using var lastMember = await api.CreateMemberClientAsync(name: last);
        await FollowAsync(last);
        await FollowAsync(accented);

        (await ReadAsync<PileResponse[]>(_adrien, "/me/leaderboard")).Select(pile => pile.Username)
            .Should().Equal(Adrien, accented, last);
    }

    [Fact]
    public async Task Puts_the_latest_beer_and_the_latest_follower_first()
    {
        var latest = $"Zed{_suffix}";
        using var zed = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: latest);
        await FollowAsync(latest);
        await FollowAsync(Lucas);
        await FollowAsync(Adrien, _lucas);
        await FollowAsync(Adrien, zed);

        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed")).Select(added => added.Username)
            .Should().Equal(latest, Lucas);
        (await ReadMembersAsync(_adrien, "/me/followers")).Select(member => member.Username)
            .Should().Equal(latest, Lucas);
    }

    [Fact]
    public async Task Shows_the_beers_of_the_followed_members_only()
    {
        using var stranger = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde);
        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed")).Should().BeEmpty();

        await FollowAsync(Lucas);
        await RateAsync(4);

        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed")).Should().ContainSingle()
            .Which.Should().BeEquivalentTo(new
            {
                Username = Lucas,
                BadgeColor = BadgeColor.Amber,
                BeerId = PostgresApiFixture.Blonde.Value,
                BeerName = "La Factice Blonde",
                BeerColor = BeerColor.Blonde,
                Format = BeerFormat.Can50,
                Rating = 4m,
                Discovered = false,
            });
        (await ReadAsync<FriendBeerResponse[]>(_lucas, "/me/feed")).Should().BeEmpty("the feed leaves out your own beers");
    }

    [Fact]
    public async Task Shows_a_beer_that_a_friend_has_just_added_before_its_color_is_known()
    {
        await AddToCatalogAsync(_lucas, SampleCodes.Next());
        await FollowAsync(Lucas);

        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed"))[0]
            .Should().BeEquivalentTo(new { BeerName = (string?)null, BeerColor = (BeerColor?)null, Discovered = true });
        ColorCountResponse[] colors = [new(BeerColor.Blonde, 1), new(null, 1)];
        (await ReadAsync<PileResponse[]>(_adrien, "/me/leaderboard"))[0].Colors.Should().Equal(colors);
        (await ReadAsync<MemberProfileResponse>(_adrien, $"/members/{Lucas}")).Colors.Should().Equal(colors);
    }

    [Fact]
    public async Task Shows_the_catalog_photo_of_a_beer_in_the_feed()
    {
        var beer = await api.AddBeerAsync();
        var name = $"Zoé{_suffix}";
        using var zoe = await api.CreateMemberClientAsync(collected: beer, name: name);
        await FollowAsync(name);
        await api.PhotographAsync(beer);

        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed")).Should().ContainSingle()
            .Which.CatalogPhoto.Should().NotBeNull();
    }

    [Fact]
    public async Task Gives_the_discovery_to_the_friend_who_added_the_beer_only()
    {
        var code = SampleCodes.Next();
        var other = $"Zed{_suffix}";
        using var zed = await api.CreateMemberClientAsync(name: other);
        await AddToCatalogAsync(_lucas, code);
        await zed.ScanAsync(code.Value);
        await FollowAsync(Lucas);
        await FollowAsync(other);

        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed"))
            .Where(added => added.BeerId != PostgresApiFixture.Blonde.Value)
            .Select(added => (added.Username, added.Discovered))
            .Should().Equal((other, false), (Lucas, true));
    }

    [Fact]
    public async Task Takes_the_discovery_back_when_another_member_already_had_the_beer()
    {
        await AddToCatalogAsync(_lucas, SampleCodes.Next());
        await FollowAsync(Lucas);
        var duplicate = (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed"))[0].BeerId;
        var kept = await api.AddBeerAsync();
        using var owner = await api.CreateMemberClientAsync(collected: kept);
        using var admin = await api.CreateAdminClientAsync();
        using var merged = await admin.PostAsJsonAsync(
            new Uri("/admin/beers/merge", UriKind.Relative),
            new { kept = kept.Value, duplicate },
            TestContext.Current.CancellationToken);
        merged.EnsureSuccessStatusCode();

        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed"))[0]
            .Should().BeEquivalentTo(new { BeerId = kept.Value, Discovered = false });
    }

    [Fact]
    public async Task Shows_a_beer_with_the_friends_who_have_it()
    {
        var other = $"Zed{_suffix}";
        using var zed = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: other);
        using var stranger = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde);
        await FollowAsync(Lucas);
        await FollowAsync(other);
        await RateAsync(4);
        await _lucas.ScanAsync(PostgresApiFixture.KnownCode, "bottle33");

        var beer = await ReadAsync<BeerResponse>(_adrien, $"/api/beers/{PostgresApiFixture.Blonde.Value}");

        beer.Should().BeEquivalentTo(new
        {
            Id = PostgresApiFixture.Blonde.Value,
            Name = "La Factice Blonde",
            Color = BeerColor.Blonde,
        });
        beer.Friends.Should().BeEquivalentTo(
            [
                new FriendWithBeerResponse(other, BadgeColor.Amber, Tier: null, Photo: null, [BeerFormat.Can50], Rating: null),
                new FriendWithBeerResponse(Lucas, BadgeColor.Amber, Tier: null, Photo: null, [BeerFormat.Can50, BeerFormat.Bottle33], Rating: 4),
            ],
            options => options.WithStrictOrdering());
    }

    [Fact]
    public async Task Counts_every_member_in_the_totals_of_a_beer_not_only_the_friends()
    {
        var beer = await api.AddBeerAsync();
        await api.CollectAsync(Adrien, [beer]);
        await api.CollectAsync(Lucas, [beer]);

        var shown = await ReadAsync<BeerResponse>(_adrien, $"/api/beers/{beer.Value}");

        shown.Friends.Should().BeEmpty();
        shown.Totals.Should().Be(new BeerTotalsResponse(MemberCount: 2, RatingCount: 0, AverageRating: null, LikeCount: null));
    }

    [Fact]
    public async Task Leaves_yourself_and_the_removed_formats_out_of_the_page_of_a_beer()
    {
        await FollowAsync(Lucas);
        await _lucas.ScanAsync(PostgresApiFixture.KnownCode, "bottle33");
        await RemoveAsync("/formats/can50");
        var page = $"/api/beers/{PostgresApiFixture.Blonde.Value}";

        (await ReadAsync<BeerResponse>(_adrien, page)).Friends.Should().ContainSingle()
            .Which.Formats.Should().Equal(BeerFormat.Bottle33);
        (await ReadAsync<BeerResponse>(_lucas, page)).Friends.Should().BeEmpty();

        await RemoveAsync();

        (await ReadAsync<BeerResponse>(_adrien, page)).Friends.Should().BeEmpty();
    }

    [Fact]
    public async Task Averages_the_taste_of_a_beer_over_every_member_who_has_it()
    {
        var beer = await api.AddBeerAsync();
        var page = $"/api/beers/{beer.Value}";
        using var first = await api.CreateMemberClientAsync(collected: beer);
        using var second = await api.CreateMemberClientAsync(collected: beer);
        using var third = await api.CreateMemberClientAsync(collected: beer);
        await first.DescribeAsync(beer, new { bitter = 5, fruity = 2 });
        await second.DescribeAsync(beer, new { bitter = 2 });
        (await ReadAsync<BeerResponse>(_adrien, page)).TasteProfile.Should().BeNull();

        await third.DescribeAsync(beer, new { bitter = 2 });

        (await ReadAsync<BeerResponse>(_adrien, page)).TasteProfile.Should().Be(
            new TasteProfileResponse(Members: 3, Bitter: 3, Sweet: null, Sour: null, Fruity: 2, Roasted: null));

        using var removed = await third.DeleteAsync(
            new Uri($"/me/collection/{beer.Value}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        (await ReadAsync<BeerResponse>(_adrien, page)).TasteProfile.Should().BeNull();
    }

    [Fact]
    public async Task Says_when_the_beer_does_not_exist()
    {
        using var response = await _adrien.GetAsync(
            new Uri($"/api/beers/{Guid.CreateVersion7()}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Leaves_out_a_removed_format_then_a_removed_beer()
    {
        await FollowAsync(Lucas);
        await _lucas.ScanAsync(PostgresApiFixture.KnownCode, "bottle33");
        (await ReadAsync<MemberProfileResponse>(_adrien, $"/members/{Lucas}")).FormatCount.Should().Be(2);

        await RemoveAsync("/formats/can50");

        (await ReadAsync<MemberProfileResponse>(_adrien, $"/members/{Lucas}")).FormatCount.Should().Be(1);
        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed")).Should().ContainSingle()
            .Which.Format.Should().Be(BeerFormat.Bottle33);

        await RemoveAsync();

        (await ReadAsync<MemberProfileResponse>(_adrien, $"/members/{Lucas}"))
            .Should().BeEquivalentTo(new { BeerCount = 0, FormatCount = 0, Level = 0 });
        (await ReadMembersAsync(_adrien, "/me/following")).Should().ContainSingle().Which.BeerCount.Should().Be(0);
        (await ReadAsync<PileResponse[]>(_adrien, "/me/leaderboard")).Should().OnlyContain(pile => pile.BeerCount == 0);
        (await ReadAsync<FriendBeerResponse[]>(_adrien, "/me/feed")).Should().BeEmpty();
    }

    private static bool HasField(JsonElement element, string name) => element.TryGetProperty(name, out _);

    private async Task<int> ReadCommonBeerCountAsync() =>
        (await ReadAsync<MemberProfileResponse>(_adrien, $"/members/{Lucas}")).CommonBeerCount;

    private static Task<MemberSummaryResponse[]> ReadMembersAsync(HttpClient reader, string path) =>
        ReadAsync<MemberSummaryResponse[]>(reader, path);

    private static async Task<T> ReadAsync<T>(HttpClient reader, string path)
        where T : class
    {
        using var response = await reader.GetAsync(new Uri(path, UriKind.Relative), TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await response.Content.ReadFromJsonAsync<T>(ApiJson.Options, TestContext.Current.CancellationToken);
        return body.Should().NotBeNull().And.Subject.Should().BeAssignableTo<T>().Subject;
    }

    private static async Task AddToCatalogAsync(HttpClient member, Gtin code)
    {
        using var form = SampleForms.ContentOf(SampleForms.Addition(Guid.CreateVersion7(), code.Value, name: "Canular Cerise"));
        using var added = await member.PostAsync(
            new Uri("/codes", UriKind.Relative),
            form,
            TestContext.Current.CancellationToken);
        added.EnsureSuccessStatusCode();
    }

    private static async Task<ErrorCode?> ReadCodeAsync(HttpResponseMessage response)
    {
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        return problem.GetProperty("code").Deserialize<ErrorCode>(ApiJson.Options);
    }

    private async Task FollowAsync(string username, HttpClient? follower = null) =>
        await SendAsync(HttpMethod.Put, username, HttpStatusCode.NoContent, follower);

    private async Task<ErrorCode?> SendAsync(
        HttpMethod method,
        string username,
        HttpStatusCode expected,
        HttpClient? follower = null)
    {
        using var request = new HttpRequestMessage(method, new Uri($"/me/following/{username}", UriKind.Relative));
        using var response = await (follower ?? _adrien).SendAsync(request, TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(expected);
        return response.IsSuccessStatusCode ? null : await ReadCodeAsync(response);
    }

    private async Task RemoveAsync(string format = "")
    {
        using var response = await _lucas.DeleteAsync(
            new Uri($"/me/collection/{PostgresApiFixture.Blonde.Value}{format}", UriKind.Relative),
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task RateAsync(decimal rating)
    {
        using var response = await _lucas.PutAsJsonAsync(
            new Uri($"/me/collection/{PostgresApiFixture.Blonde.Value}/rating", UriKind.Relative),
            new { rating },
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
