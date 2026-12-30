using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Friends;
using Decaps.Api.Members;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class WorldLeaderboardTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string World = "/me/leaderboard/world";

    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();
    private BeerId[] _beers = [];

    private string Adrien => $"Adrien{_suffix}";

    private string Lucas => $"Lucas{_suffix}";

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(name: Adrien);
        _lucas = await api.CreateMemberClientAsync(name: Lucas);
        _beers = [await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync()];
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Ranks_members_who_do_not_follow_each_other_by_number_of_beers()
    {
        await api.CollectAsync(Adrien, _beers[..2]);
        await api.CollectAsync(Lucas, _beers);

        var (adrien, lucas) = (await PlaceOfAsync(Adrien), await PlaceOfAsync(Lucas));

        lucas.Should().BeEquivalentTo(new { IsYou = false, BeerCount = 3 });
        adrien.Should().BeEquivalentTo(new { IsYou = true, BeerCount = 2 });
        adrien.Rank.Should().BeGreaterThan(lucas.Rank);
        adrien.Place.Should().BeGreaterThan(lucas.Place);
    }

    [Fact]
    public async Task Gives_the_same_rank_to_as_many_beers()
    {
        await api.CollectAsync(Adrien, _beers);
        await api.CollectAsync(Lucas, _beers);

        var (adrien, lucas) = (await PlaceOfAsync(Adrien), await PlaceOfAsync(Lucas));

        lucas!.Rank.Should().Be(adrien!.Rank);
        lucas.Place.Should().BeGreaterThan(adrien.Place);
    }

    [Fact]
    public async Task Counts_a_beer_once_whatever_its_formats()
    {
        await api.CollectAsync(Adrien, _beers[..1]);
        using var added = await _adrien.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), code = PostgresApiFixture.CanCode },
            TestContext.Current.CancellationToken);

        (await PlaceOfAsync(Adrien))!.BeerCount.Should().Be(
            (await _adrien.ReadAsync<PileResponse[]>("/me/leaderboard")).Single().BeerCount);
    }

    [Fact]
    public async Task Leaves_out_a_member_without_a_beer()
    {
        (await PlaceOfAsync(Adrien)).Should().BeNull();
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Hides_two_blocked_members_from_each_other(bool isBlocker)
    {
        await api.CollectAsync(Adrien, _beers);
        await api.CollectAsync(Lucas, _beers);
        var (blocker, blocked) = isBlocker ? (_adrien, Lucas) : (_lucas, Adrien);
        using var block = await blocker.PutAsync(
            new Uri($"/me/blocked-members/{blocked}", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        block.EnsureSuccessStatusCode();

        (await PlaceOfAsync(Lucas)).Should().BeNull();
        (await PlaceOfAsync(Adrien)).Should().NotBeNull();
    }

    [Fact]
    public async Task Leaves_out_a_member_who_asked_for_it_until_they_come_back()
    {
        await api.CollectAsync(Lucas, _beers);

        (await ShowInTheWorldAsync(_lucas, isShown: false)).InWorldLeaderboard.Should().BeFalse();
        (await PlaceOfAsync(Lucas)).Should().BeNull();
        (await PlaceOfAsync(Lucas, _lucas)).Should().BeNull();

        (await ShowInTheWorldAsync(_lucas, isShown: true)).InWorldLeaderboard.Should().BeTrue();
        (await PlaceOfAsync(Lucas)).Should().NotBeNull();
    }

    private static async Task<ProfileResponse> ShowInTheWorldAsync(HttpClient member, bool isShown)
    {
        using var response = await member.PatchAsJsonAsync(
            new Uri("/me", UriKind.Relative),
            new { inWorldLeaderboard = isShown },
            TestContext.Current.CancellationToken);
        return (await response.Content.ReadFromJsonAsync<ProfileResponse>(
            ApiJson.Options,
            TestContext.Current.CancellationToken))!;
    }

    private async Task<WorldPlaceResponse?> PlaceOfAsync(string username, HttpClient? reader = null) =>
        (await (reader ?? _adrien).ReadAsync<WorldPlaceResponse[]>(World))
            .SingleOrDefault(place => place.Username == username);
}
