using System.Net;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class WishEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];

    private HttpClient _adrien = new();

    private string Adrien => $"Adrien{_suffix}";

    private string Lucas => $"Lucas{_suffix}";

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _adrien = await api.CreateMemberClientAsync(name: Adrien);

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Keeps_the_beers_that_a_member_would_like_to_taste_the_latest_first()
    {
        var first = await api.AddBeerAsync();
        var latest = await api.AddBeerAsync();

        await WishAsync(first);
        await WishAsync(latest);
        await WishAsync(first);

        (await ReadWishesAsync()).Should().Equal(latest.Value, first.Value);
        (await IsWishedAsync(first)).Should().BeTrue();
    }

    [Fact]
    public async Task Forgets_a_beer_that_the_member_takes_off_the_list()
    {
        var beer = await api.AddBeerAsync();
        await WishAsync(beer);

        await ForgetAsync(beer);
        await ForgetAsync(beer);

        (await ReadWishesAsync()).Should().BeEmpty();
        (await IsWishedAsync(beer)).Should().BeFalse();
    }

    [Fact]
    public async Task Keeps_the_list_of_each_member_apart()
    {
        var beer = await api.AddBeerAsync();
        using var lucas = await api.CreateMemberClientAsync(name: Lucas);
        await WishAsync(beer);

        (await IsWishedAsync(beer, lucas)).Should().BeFalse();
        await ForgetAsync(beer, lucas);

        (await ReadWishesAsync()).Should().Equal(beer.Value);
        (await ReadWishesAsync(lucas)).Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_a_beer_that_does_not_exist()
    {
        using var answer = await SendAsync(HttpMethod.Put, new BeerId(Guid.CreateVersion7()), _adrien);

        answer.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Leaves_out_a_beer_once_found_and_gives_it_back_when_it_leaves_the_collection()
    {
        var beer = await api.AddBeerAsync();
        await WishAsync(beer);

        await api.CollectAsync(Adrien, [beer]);
        (await ReadWishesAsync()).Should().BeEmpty();

        using var removed = await _adrien.DeleteAsync(
            new Uri($"/me/collection/{beer.Value}", UriKind.Relative),
            Cancelled);
        removed.EnsureSuccessStatusCode();
        (await ReadWishesAsync()).Should().Equal(beer.Value);
    }

    [Fact]
    public async Task Shows_the_format_that_most_members_have_and_none_when_nobody_has_the_beer()
    {
        var beer = await api.AddBeerAsync();
        await WishAsync(beer);
        (await ReadListAsync(_adrien)).Should().ContainSingle().Which.Format.Should().BeNull();

        await CollectAsNewMemberAsync(beer, BeerFormat.Bottle33);
        await CollectAsNewMemberAsync(beer, BeerFormat.Can50);
        await CollectAsNewMemberAsync(beer, BeerFormat.Can50);

        (await ReadListAsync(_adrien)).Should().ContainSingle().Which.Format.Should().Be(BeerFormat.Can50);
    }

    [Fact]
    public async Task Follows_a_beer_that_is_merged_and_leaves_with_a_beer_that_is_deleted()
    {
        using var admin = await api.CreateAdminClientAsync();
        using var lucas = await api.CreateMemberClientAsync(name: Lucas);
        var kept = await api.AddBeerAsync();
        var duplicate = await api.AddBeerAsync();
        await WishAsync(duplicate);
        await WishAsync(duplicate, lucas);
        await WishAsync(kept, lucas);

        await admin.MergeAsync(kept, duplicate);

        (await ReadWishesAsync()).Should().Equal(kept.Value);
        (await ReadWishesAsync(lucas)).Should().Equal(kept.Value);

        using var deleted = await admin.DeleteAsync(new Uri($"/admin/beers/{kept.Value}", UriKind.Relative), Cancelled);
        deleted.EnsureSuccessStatusCode();
        (await ReadWishesAsync()).Should().BeEmpty();
    }

    private static Task<WishedBeerResponse[]> ReadListAsync(HttpClient reader) =>
        reader.ReadAsync<WishedBeerResponse[]>("/me/wishes");

    private static async Task<HttpResponseMessage> SendAsync(HttpMethod method, BeerId beer, HttpClient member)
    {
        using var request = new HttpRequestMessage(method, new Uri($"/me/wishes/{beer.Value}", UriKind.Relative));
        return await member.SendAsync(request, Cancelled);
    }

    private async Task CollectAsNewMemberAsync(BeerId beer, BeerFormat format)
    {
        var name = $"M{Guid.CreateVersion7().ToString("N")[^8..]}";
        using var member = await api.CreateMemberClientAsync(name: name);
        await api.CollectAsync(name, [beer], format);
    }

    private async Task WishAsync(BeerId beer, HttpClient? member = null)
    {
        using var answer = await SendAsync(HttpMethod.Put, beer, member ?? _adrien);
        answer.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task ForgetAsync(BeerId beer, HttpClient? member = null)
    {
        using var answer = await SendAsync(HttpMethod.Delete, beer, member ?? _adrien);
        answer.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task<IEnumerable<Guid>> ReadWishesAsync(HttpClient? reader = null) =>
        (await ReadListAsync(reader ?? _adrien)).Select(wished => wished.Id);

    private async Task<bool> IsWishedAsync(BeerId beer, HttpClient? reader = null) =>
        (await (reader ?? _adrien).ReadAsync<BeerResponse>($"/api/beers/{beer.Value}")).IsWished;
}
