using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class BlockEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();
    private HttpClient _ines = new();

    private string Adrien => $"Adrien{_suffix}";

    private string Lucas => $"Éluc{_suffix}";

    private string Ines => $"Ines{_suffix}";

    public static TheoryData<bool> EitherSide => [true, false];

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: Adrien);
        _lucas = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: Lucas);
        _ines = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde, name: Ines);
        await api.FollowAsync(Adrien, Lucas);
        await api.FollowAsync(Lucas, Adrien);
        await api.FollowAsync(Adrien, Ines);
        await api.FollowAsync(Lucas, Ines);
        await api.FollowAsync(Ines, Adrien);
        await api.FollowAsync(Ines, Lucas);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        _ines.Dispose();
        return ValueTask.CompletedTask;
    }

    [Theory]
    [MemberData(nameof(EitherSide))]
    public async Task Hides_the_two_members_from_each_other_whoever_blocked(bool isBlocker)
    {
        await BlockAsync(Lucas);
        var (reader, other) = isBlocker ? (_adrien, Lucas) : (_lucas, Adrien);

        await IsUnknownAsync(reader, HttpMethod.Get, $"/members/{other}");
        await IsUnknownAsync(reader, HttpMethod.Get, $"/members/{other}/collection");
        await IsUnknownAsync(reader, HttpMethod.Get, $"/members/{other}/extras");
        await IsUnknownAsync(reader, HttpMethod.Put, $"/me/following/{other}");
        await IsUnknownAsync(reader, HttpMethod.Delete, $"/me/following/{other}");
        (await reader.ReadAsync<MemberSummaryResponse[]>($"/members?username={other}")).Should().BeEmpty();
    }

    [Theory]
    [MemberData(nameof(EitherSide))]
    public async Task Takes_each_one_out_of_the_friends_of_the_other_even_with_a_follow_left(bool isBlocker)
    {
        await BlockAsync(Lucas);
        await FollowEachOtherAsync();
        var (reader, other) = isBlocker ? (_adrien, Lucas) : (_lucas, Adrien);

        (await reader.ReadAsync<MemberSummaryResponse[]>("/me/following")).Select(member => member.Username)
            .Should().Equal(Ines);
        (await reader.ReadAsync<MemberSummaryResponse[]>("/me/followers")).Select(member => member.Username)
            .Should().Equal(Ines);
        (await reader.ReadAsync<PileResponse[]>("/me/leaderboard")).Select(pile => pile.Username)
            .Should().NotContain(other).And.HaveCount(2);
        (await reader.ReadAsync<FriendBeerResponse[]>("/me/feed")).Select(added => added.Username)
            .Should().Equal(Ines);
        (await reader.ReadAsync<BeerResponse>($"/api/beers/{PostgresApiFixture.Blonde.Value}"))
            .Friends.Select(friend => friend.Username).Should().Equal(Ines);
        (await reader.ReadAsync<RecipientResponse[]>(
            $"/me/collection/{PostgresApiFixture.Blonde.Value}/recipients")).Select(friend => friend.Username)
            .Should().Equal(Ines);
    }

    [Theory]
    [MemberData(nameof(EitherSide))]
    public async Task Stops_and_hides_the_cheers_between_them(bool isBlocker)
    {
        await CheerAsync(_adrien, Lucas);
        await CheerAsync(_lucas, Adrien);
        await CheerAsync(_adrien, Ines);
        await CheerAsync(_lucas, Ines);

        await BlockAsync(Lucas);
        var (reader, other) = isBlocker ? (_adrien, Lucas) : (_lucas, Adrien);

        await IsUnknownAsync(reader, HttpMethod.Put, CheerOf(other), ErrorCode.Unexpected);
        await IsUnknownAsync(reader, HttpMethod.Delete, CheerOf(other), ErrorCode.Unexpected);
        (await reader.ReadAsync<BeerResponse>($"/api/beers/{PostgresApiFixture.Blonde.Value}")).Cheers.Should().BeEmpty();
        (await reader.ReadAsync<FriendBeerResponse[]>("/me/feed")).Should().ContainSingle()
            .Which.Cheers.Should().BeEquivalentTo(new { Yours = true, Others = Array.Empty<string>() });
        (await _ines.ReadAsync<BeerResponse>($"/api/beers/{PostgresApiFixture.Blonde.Value}"))
            .Cheers.Should().BeEquivalentTo(Adrien, Lucas);
    }

    [Theory]
    [MemberData(nameof(EitherSide))]
    public async Task Hides_the_beers_that_they_sent_to_each_other(bool isBlocker)
    {
        var tasted = await api.AddBeerAsync();
        var waiting = await api.AddBeerAsync();
        await api.CollectAsync(Adrien, [tasted, waiting]);
        await SendBeerAsync(tasted);
        await SendBeerAsync(waiting);
        await _lucas.ScanAsync((await api.AddCodeAsync(tasted)).Value, "can50");
        (await _adrien.ReadAsync<SentBeersResponse>("/me/sent-beers")).Tasted.Should().ContainSingle();
        (await _lucas.ReadAsync<SentBeersResponse>("/me/sent-beers")).Received.Should().ContainSingle();

        await BlockAsync(isBlocker ? Lucas : Adrien, isBlocker ? _adrien : _lucas);
        await FollowEachOtherAsync();

        (await _adrien.ReadAsync<SentBeersResponse>("/me/sent-beers")).Tasted.Should().BeEmpty();
        (await _lucas.ReadAsync<SentBeersResponse>("/me/sent-beers")).Received.Should().BeEmpty();
        (await _lucas.ReadAsync<BeerResponse>($"/api/beers/{waiting.Value}")).SentBy.Should().BeEmpty();
    }

    [Fact]
    public async Task Lists_the_blocked_members_to_the_one_who_blocked_them_only()
    {
        await BlockAsync(Lucas);
        await BlockAsync(Ines);

        (await ReadBlockedAsync(_adrien)).Should().Equal(Lucas, Ines);
        (await ReadBlockedAsync(_lucas)).Should().BeEmpty();
    }

    [Fact]
    public async Task Blocks_once_when_the_request_is_sent_again()
    {
        await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => BlockAsync(Lucas)));
        await BlockAsync(Lucas.ToUpperInvariant());

        (await ReadBlockedAsync(_adrien)).Should().Equal(Lucas);
    }

    [Fact]
    public async Task Finds_the_member_again_once_unblocked_without_following_anew()
    {
        await BlockAsync(Lucas);

        await SendAsync(_adrien, HttpMethod.Delete, BlockOf(Lucas), HttpStatusCode.NoContent);
        await SendAsync(_adrien, HttpMethod.Delete, BlockOf(Lucas), HttpStatusCode.NoContent);

        (await ReadBlockedAsync(_adrien)).Should().BeEmpty();
        (await _adrien.ReadAsync<MemberProfileResponse>($"/members/{Lucas}")).Followed.Should().BeFalse();
        (await _lucas.ReadAsync<MemberProfileResponse>($"/members/{Adrien}")).Followed.Should().BeFalse();
    }

    [Fact]
    public async Task Shows_the_past_cheers_again_once_unblocked()
    {
        await CheerAsync(_lucas, Adrien);
        await BlockAsync(Lucas);

        await SendAsync(_adrien, HttpMethod.Delete, BlockOf(Lucas), HttpStatusCode.NoContent);

        (await _adrien.ReadAsync<BeerResponse>($"/api/beers/{PostgresApiFixture.Blonde.Value}"))
            .Cheers.Should().Equal(Lucas);
    }

    [Fact]
    public async Task Leaves_no_follow_behind_when_one_arrives_during_the_block()
    {
        foreach (var _ in Enumerable.Range(0, 20))
        {
            await Task.WhenAll(TryFollowAsync(_lucas, Adrien), BlockAsync(Lucas), TryFollowAsync(_adrien, Lucas));
            await SendAsync(_adrien, HttpMethod.Delete, BlockOf(Lucas), HttpStatusCode.NoContent);

            (await _adrien.ReadAsync<MemberProfileResponse>($"/members/{Lucas}")).Followed.Should().BeFalse();
            (await _lucas.ReadAsync<MemberProfileResponse>($"/members/{Adrien}")).Followed.Should().BeFalse();
        }
    }

    [Fact]
    public async Task Keeps_one_block_when_both_block_at_the_same_moment()
    {
        foreach (var _ in Enumerable.Range(0, 20))
        {
            await Task.WhenAll(TryAsync(_adrien, BlockOf(Lucas)), TryAsync(_lucas, BlockOf(Adrien)));
            var isBlockedByAdrien = (await ReadBlockedAsync(_adrien)).Any();
            (await ReadBlockedAsync(_lucas)).Any().Should().Be(!isBlockedByAdrien);

            var (blocker, blocked) = isBlockedByAdrien ? (_adrien, Lucas) : (_lucas, Adrien);
            await SendAsync(blocker, HttpMethod.Delete, BlockOf(blocked), HttpStatusCode.NoContent);
        }
    }

    [Fact]
    public async Task Leaves_the_block_of_the_other_one_in_place()
    {
        await BlockAsync(Lucas);

        await IsUnknownAsync(_lucas, HttpMethod.Put, BlockOf(Adrien));
        await IsUnknownAsync(_lucas, HttpMethod.Delete, BlockOf(Adrien));

        await IsUnknownAsync(_lucas, HttpMethod.Get, $"/members/{Adrien}");
    }

    [Fact]
    public async Task Refuses_to_block_yourself_or_someone_who_does_not_exist()
    {
        (await SendAsync(_adrien, HttpMethod.Put, BlockOf(Adrien), HttpStatusCode.BadRequest))
            .Should().Be(ErrorCode.CannotBlockYourself);
        await IsUnknownAsync(_adrien, HttpMethod.Put, BlockOf("nobody"));
        await IsUnknownAsync(_adrien, HttpMethod.Put, BlockOf("%25"));
        await IsUnknownAsync(_adrien, HttpMethod.Delete, BlockOf("nobody"));
    }

    [Fact]
    public async Task Still_counts_the_beers_of_a_blocked_member_in_the_totals()
    {
        var beer = await api.AddBeerAsync();
        await api.CollectAsync(Lucas, [beer]);

        await BlockAsync(Lucas);

        (await _adrien.ReadAsync<BeerResponse>($"/api/beers/{beer.Value}")).Totals.MemberCount.Should().Be(1);
    }

    [Fact]
    public async Task Still_receives_the_report_of_a_member_blocked_by_the_one_they_report()
    {
        await BlockAsync(Lucas);

        using var reported = await _lucas.PostAsJsonAsync(
            new Uri($"/members/{Adrien}/reports", UriKind.Relative),
            new { subject = "username" },
            TestContext.Current.CancellationToken);

        reported.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private static async Task TryAsync(HttpClient member, string path)
    {
        using var response = await member.PutAsync(
            new Uri(path, UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().BeOneOf(HttpStatusCode.NoContent, HttpStatusCode.NotFound);
    }

    private static Task TryFollowAsync(HttpClient member, string followed) =>
        TryAsync(member, $"/me/following/{followed}");

    private static string BlockOf(string username) => $"/me/blocked-members/{username}";

    private static string CheerOf(string username) =>
        $"/members/{username}/collection/{PostgresApiFixture.Blonde.Value}/cheer";

    private static async Task<IEnumerable<string>> ReadBlockedAsync(HttpClient reader) =>
        (await reader.ReadAsync<MemberSummaryResponse[]>("/me/blocked-members")).Select(member => member.Username);

    private static async Task CheerAsync(HttpClient member, string friend) =>
        await SendAsync(member, HttpMethod.Put, CheerOf(friend), HttpStatusCode.NoContent);

    private static async Task IsUnknownAsync(
        HttpClient reader,
        HttpMethod method,
        string path,
        ErrorCode expected = ErrorCode.UnknownMember) =>
        (await SendAsync(reader, method, path, HttpStatusCode.NotFound)).Should().Be(expected);

    private static async Task<ErrorCode?> SendAsync(
        HttpClient member,
        HttpMethod method,
        string path,
        HttpStatusCode expected)
    {
        using var request = new HttpRequestMessage(method, new Uri(path, UriKind.Relative));
        using var response = await member.SendAsync(request, TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(expected);
        return response.IsSuccessStatusCode
            ? null
            : (await response.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, TestContext.Current.CancellationToken))?.Code;
    }

    private async Task FollowEachOtherAsync()
    {
        await api.FollowAsync(Adrien, Lucas);
        await api.FollowAsync(Lucas, Adrien);
    }

    private async Task BlockAsync(string username, HttpClient? member = null) =>
        await SendAsync(member ?? _adrien, HttpMethod.Put, BlockOf(username), HttpStatusCode.NoContent);

    private async Task SendBeerAsync(BeerId beer)
    {
        using var sent = await _adrien.PostAsJsonAsync(
            new Uri($"/me/collection/{beer.Value}/recipients", UriKind.Relative),
            new { recipients = new[] { Lucas }, word = "loved" },
            TestContext.Current.CancellationToken);
        sent.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
