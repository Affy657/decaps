using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class CheerEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly BeerId Blonde = PostgresApiFixture.Blonde;

    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];

    private HttpClient _adrien = new();
    private HttpClient _ines = new();
    private HttpClient _lucas = new();

    private string Adrien => $"Adrien{_suffix}";

    private string Ines => $"Inès{_suffix}";

    private string Lucas => $"Éluc{_suffix}";

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(name: Adrien);
        _ines = await api.CreateMemberClientAsync(name: Ines);
        _lucas = await api.CreateMemberClientAsync(collected: Blonde, name: Lucas);
        await FollowLucasAsync(_adrien);
        await FollowLucasAsync(_ines);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _ines.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_who_cheered_the_first_one_first_and_says_when_it_is_you()
    {
        (await ReadFeedCheersAsync(_adrien)).Should().BeEquivalentTo(new CheersResponse(Yours: false, []));

        await CheerAsync(_ines);
        await CheerAsync(_adrien);
        await CheerAsync(_adrien);

        (await ReadFeedCheersAsync(_adrien)).Should().BeEquivalentTo(new CheersResponse(Yours: true, [Ines]));
        (await ReadFeedCheersAsync(_ines)).Should().BeEquivalentTo(new CheersResponse(Yours: true, [Adrien]));
        (await ReadOwnCheersAsync(_lucas)).Should().Equal(Ines, Adrien);
    }

    [Fact]
    public async Task Names_the_others_in_the_order_of_their_cheers()
    {
        await CheerAsync(_ines);
        await CheerAsync(_adrien);
        using var reader = await api.CreateMemberClientAsync();
        await FollowLucasAsync(reader);

        (await ReadFeedCheersAsync(reader)).Others.Should().Equal(Ines, Adrien);
    }

    [Fact]
    public async Task Takes_only_your_own_cheer_back()
    {
        await CheerAsync(_ines);
        await CheerAsync(_adrien);

        await SendAsync(_adrien, HttpMethod.Delete, Blonde, HttpStatusCode.NoContent);
        await SendAsync(_adrien, HttpMethod.Delete, Blonde, HttpStatusCode.NoContent);

        (await ReadFeedCheersAsync(_adrien)).Should().BeEquivalentTo(new CheersResponse(Yours: false, [Ines]));
    }

    [Fact]
    public async Task Keeps_the_cheers_of_a_friend_apart_from_yours_on_the_same_beer()
    {
        await api.CollectAsync(Adrien, [Blonde]);
        await CheerAsync(_ines);

        (await ReadOwnCheersAsync(_adrien)).Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_a_beer_that_the_friend_does_not_have_and_your_own()
    {
        var other = await api.AddBeerAsync();

        foreach (var method in new[] { HttpMethod.Put, HttpMethod.Delete })
        {
            await SendAsync(_adrien, method, other, HttpStatusCode.NotFound);
            await SendAsync(_adrien, method, Blonde, HttpStatusCode.NotFound, "nobody");
            await SendAsync(_adrien, method, Blonde, HttpStatusCode.NotFound, "%25");
        }

        await SendAsync(_lucas, HttpMethod.Put, Blonde, HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Gives_the_cheers_back_with_a_restored_beer()
    {
        await CheerAsync(_adrien);
        await RemoveBeerOfLucasAsync();
        await SendAsync(_ines, HttpMethod.Put, Blonde, HttpStatusCode.NotFound);

        using var restored = await _lucas.PostAsync(
            new Uri($"/me/collection/{Blonde.Value}/restore", UriKind.Relative),
            content: null,
            Cancelled);
        restored.EnsureSuccessStatusCode();

        (await ReadOwnCheersAsync(_lucas)).Should().Equal(Adrien);
    }

    [Fact]
    public async Task Starts_without_a_cheer_when_the_beer_is_scanned_again_after_its_removal()
    {
        await CheerAsync(_adrien);
        await RemoveBeerOfLucasAsync();

        await _lucas.ScanAsync(PostgresApiFixture.CanCode);

        (await ReadFeedCheersAsync(_adrien)).Should().BeEquivalentTo(new CheersResponse(Yours: false, []));
    }

    [Fact]
    public async Task Moves_the_cheers_with_a_merged_beer()
    {
        var duplicate = await api.AddBeerAsync();
        var kept = await api.AddBeerAsync();
        await api.CollectAsync(Lucas, [duplicate]);
        await SendAsync(_adrien, HttpMethod.Put, duplicate, HttpStatusCode.NoContent);
        using var admin = await api.CreateAdminClientAsync();

        using var merged = await admin.PostAsJsonAsync(
            new Uri("/admin/beers/merge", UriKind.Relative),
            new { kept = kept.Value, duplicate = duplicate.Value },
            Cancelled);

        merged.EnsureSuccessStatusCode();
        (await ReadOwnCheersAsync(_lucas, kept)).Should().Equal(Adrien);
    }

    [Fact]
    public async Task Hides_the_cheers_of_a_suspended_member_and_takes_none_for_them()
    {
        await CheerAsync(_ines);
        await CheerAsync(_adrien);

        await SuspendAsync(Ines);

        (await ReadFeedCheersAsync(_adrien)).Others.Should().BeEmpty();
        (await ReadOwnCheersAsync(_lucas)).Should().Equal(Adrien);

        await SuspendAsync(Lucas);

        await SendAsync(_adrien, HttpMethod.Put, Blonde, HttpStatusCode.NotFound);
    }

    private async Task SuspendAsync(string username)
    {
        using var admin = await api.CreateAdminClientAsync();
        using var suspended = await admin.PutAsJsonAsync(
            new Uri($"/admin/members/{username}/strikes/{Guid.CreateVersion7()}", UriKind.Relative),
            new { reason = "offensiveContent", isSerious = true },
            Cancelled);
        suspended.EnsureSuccessStatusCode();
    }

    private static async Task<T> ReadAsync<T>(HttpClient reader, string path)
        where T : class
    {
        var answer = await reader.GetFromJsonAsync<T>(new Uri(path, UriKind.Relative), ApiJson.Options, Cancelled);
        return answer.Should().NotBeNull().And.Subject.Should().BeAssignableTo<T>().Subject;
    }

    private static async Task<CheersResponse> ReadFeedCheersAsync(HttpClient reader) =>
        (await ReadAsync<FriendBeerResponse[]>(reader, "/me/feed")).Should().ContainSingle().Subject.Cheers;

    private static async Task<IReadOnlyList<string>> ReadOwnCheersAsync(HttpClient reader, BeerId? beer = null) =>
        (await ReadAsync<BeerResponse>(reader, $"/api/beers/{(beer ?? Blonde).Value}")).Cheers;

    private async Task FollowLucasAsync(HttpClient follower)
    {
        using var followed = await follower.PutAsync(
            new Uri($"/me/following/{Lucas}", UriKind.Relative),
            content: null,
            Cancelled);
        followed.EnsureSuccessStatusCode();
    }

    private Task CheerAsync(HttpClient member) => SendAsync(member, HttpMethod.Put, Blonde, HttpStatusCode.NoContent);

    private async Task SendAsync(
        HttpClient member,
        HttpMethod method,
        BeerId beer,
        HttpStatusCode expected,
        string? friend = null)
    {
        var path = $"/members/{friend ?? Lucas}/collection/{beer.Value}/cheer";
        using var request = new HttpRequestMessage(method, new Uri(path, UriKind.Relative));
        using var answer = await member.SendAsync(request, Cancelled);
        answer.StatusCode.Should().Be(expected);
    }

    private async Task RemoveBeerOfLucasAsync()
    {
        using var removed = await _lucas.DeleteAsync(
            new Uri($"/me/collection/{Blonde.Value}", UriKind.Relative),
            Cancelled);
        removed.EnsureSuccessStatusCode();
    }
}
