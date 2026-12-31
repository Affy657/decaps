using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;
using Decaps.Tests;

namespace Decaps.Api.IntegrationTests;

public sealed class DiscoveryTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];
    private HttpClient _adrien = new();
    private HttpClient _lucas = new();
    private BeerId _beer;
    private string _code = string.Empty;

    private string Adrien => $"Adrien{_suffix}";

    private string Lucas => $"Lucas{_suffix}";

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(name: Adrien);
        _lucas = await api.CreateMemberClientAsync(name: Lucas);
        _beer = await api.AddBeerAsync();
        _code = (await api.AddCodeAsync(_beer)).Value;
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Gives_the_discovery_to_the_first_member_who_adds_a_beer_of_the_catalog()
    {
        (await AddAsync(_adrien)).Should().Be((true, 25));
        (await AddAsync(_lucas)).Should().Be((false, 20));

        (await ReadExperienceAsync(_adrien)).Should().Be(25);
        (await ReadExperienceAsync(_lucas)).Should().Be(20);
    }

    [Fact]
    public async Task Shows_the_discovery_to_the_friends()
    {
        await AddAsync(_adrien);
        await api.FollowAsync(Lucas, Adrien);

        (await _lucas.ReadAsync<FriendBeerResponse[]>("/me/feed")).Should().ContainSingle().Which.Discovered.Should().BeTrue();
    }

    [Fact]
    public async Task Leaves_the_discovery_to_the_next_member_when_the_first_one_removes_the_beer()
    {
        await AddAsync(_adrien);
        using var removed = await _adrien.DeleteAsync(
            new Uri($"/me/collection/{_beer.Value}", UriKind.Relative),
            Cancelled);
        removed.EnsureSuccessStatusCode();

        (await ReadExperienceAsync(_adrien)).Should().Be(0);
        (await AddAsync(_lucas)).Should().Be((true, 25));
        (await AddAsync(_adrien)).Should().Be((false, 20));
    }

    [Fact]
    public async Task Counts_a_beer_sent_by_a_member_once()
    {
        using var form = SampleForms.ContentOf(
            SampleForms.Addition(Guid.CreateVersion7(), SampleCodes.Next().Value, name: "Canular Cerise"));
        using var added = await _adrien.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);
        added.EnsureSuccessStatusCode();

        (await ReadExperienceAsync(_adrien)).Should().Be(10);
    }

    private async Task<(bool Discovered, int Experience)> AddAsync(HttpClient member)
    {
        using var scanned = await member.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = _code, format = "bottle33" },
            Cancelled);
        var added = (NewBeer)(await scanned.Content.ReadFromJsonAsync<ScanResponse>(ApiJson.Options, Cancelled))!;
        return (added.Discovered, added.EarnedExperience);
    }

    private static async Task<int> ReadExperienceAsync(HttpClient member) =>
        (await member.ReadAsync<CollectionResponse>("/me/collection")).Progress.Experience;
}
