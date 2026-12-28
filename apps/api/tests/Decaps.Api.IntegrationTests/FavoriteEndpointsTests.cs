using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Api.IntegrationTests;

public sealed class FavoriteEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _name = $"Adrien{Guid.CreateVersion7().ToString("N")[^8..]}";
    private readonly List<BeerId> _beers = [];

    private HttpClient _adrien = new();

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(name: _name);
        for (var added = 0; added < 5; added++)
        {
            _beers.Add(await api.AddBeerAsync());
        }

        await api.CollectAsync(_name, _beers);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_the_favorites_in_the_chosen_order()
    {
        using var lucas = await api.CreateMemberClientAsync();

        await ChooseAsync(_beers[2], _beers[0], _beers[3], _beers[1]);
        await ChooseAsync(_beers[4], _beers[2]);

        (await ReadFavoritesAsync()).Should().Equal(_beers[4], _beers[2]);
        var profile = await lucas.ReadAsync<MemberProfileResponse>($"/members/{_name}");
        profile.Favorites.Select(favorite => new BeerId(favorite.BeerId)).Should().Equal(_beers[4], _beers[2]);
        profile.Favorites[0].Should().BeEquivalentTo(
            new { BeerName = "Postiche Lune", BeerColor = BeerColor.Brown, Format = BeerFormat.Can50 });
    }

    [Fact]
    public async Task Shows_the_chosen_format_of_a_favorite()
    {
        using var lucas = await api.CreateMemberClientAsync();
        await ScanAsync(_beers[0], BeerFormat.Bottle75);

        await ChooseAsync(_beers[0], _beers[1]);
        (await ReadFormatsAsync(lucas)).Should().Equal((null, BeerFormat.Can50), (null, BeerFormat.Can50));

        await ChooseWithFormatAsync(_beers[0], BeerFormat.Bottle75);
        (await ReadFormatsAsync(lucas)).Should().Equal((BeerFormat.Bottle75, BeerFormat.Bottle75));

        await ChooseAsync(_beers[0]);
        (await ReadFormatsAsync(lucas)).Should().Equal((BeerFormat.Bottle75, BeerFormat.Bottle75));

        await SendAsync(HttpMethod.Delete, _beers[0], "/formats/bottle75");
        (await ReadFormatsAsync(lucas)).Should().Equal((null, BeerFormat.Can50));

        await SendAsync(HttpMethod.Post, _beers[0], "/formats/bottle75/restore");
        (await ReadFormatsAsync(lucas)).Should().Equal((BeerFormat.Bottle75, BeerFormat.Bottle75));
    }

    [Fact]
    public async Task Refuses_a_format_that_the_member_does_not_have()
    {
        await ChooseAsync(_beers[0]);

        using var response = await PutAsync([_beers[1]], [new(_beers[1].Value, BeerFormat.Can33)]);

        (await RefusalOfAsync(response, HttpStatusCode.NotFound)).Should().Be(ErrorCode.UnknownBeer);
        (await ReadFavoritesAsync()).Should().Equal(_beers[0]);
    }

    [Fact]
    public async Task Takes_every_favorite_back()
    {
        await ChooseAsync(_beers[0]);

        await ChooseAsync();

        (await ReadFavoritesAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Gives_the_favorite_back_when_a_removal_is_undone()
    {
        await ChooseAsync(_beers[0], _beers[1]);

        await SendAsync(HttpMethod.Delete, _beers[0], string.Empty);
        (await ReadFavoritesAsync()).Should().Equal(_beers[1]);

        await SendAsync(HttpMethod.Post, _beers[0], "/restore");
        (await ReadFavoritesAsync()).Should().Equal(_beers[0], _beers[1]);
    }

    [Fact]
    public async Task Never_brings_a_fifth_favorite_back()
    {
        await ChooseAsync(_beers[0]);
        await SendAsync(HttpMethod.Delete, _beers[0], string.Empty);

        await ChooseAsync(_beers[1], _beers[2], _beers[3], _beers[4]);
        await SendAsync(HttpMethod.Post, _beers[0], "/restore");

        (await ReadFavoritesAsync()).Should().Equal(_beers.Skip(1));
    }

    [Fact]
    public async Task Never_mixes_two_choices_that_cross()
    {
        await Task.WhenAll(Enumerable.Range(0, 12).Select(number => number % 2 == 0
            ? ChooseAsync(_beers[0], _beers[1], _beers[2])
            : ChooseAsync(_beers[4], _beers[3])));

        var favorites = (await ReadFavoritesAsync()).ToList();
        favorites.Should().Equal(favorites.Count == 3 ? [_beers[0], _beers[1], _beers[2]] : [_beers[4], _beers[3]]);
    }

    [Fact]
    public async Task Refuses_five_favorites_or_a_beer_of_someone_else()
    {
        await ChooseAsync(_beers[0]);

        (await RefusalOfAsync(_beers, HttpStatusCode.BadRequest)).Should().Be(ErrorCode.InvalidFavorites);
        (await RefusalOfAsync([_beers[0], _beers[0]], HttpStatusCode.BadRequest)).Should().Be(ErrorCode.InvalidFavorites);
        (await RefusalOfAsync([_beers[1], await api.AddBeerAsync()], HttpStatusCode.NotFound)).Should().Be(ErrorCode.UnknownBeer);
        await SendAsync(HttpMethod.Delete, _beers[1], string.Empty);
        (await RefusalOfAsync([_beers[1]], HttpStatusCode.NotFound)).Should().Be(ErrorCode.UnknownBeer);

        (await ReadFavoritesAsync()).Should().Equal(_beers[0]);
    }

    private async Task<IEnumerable<BeerId>> ReadFavoritesAsync() =>
        (await _adrien.ReadAsync<CollectionResponse>("/me/collection")).Favorites.Select(beer => new BeerId(beer));

    private async Task<List<(BeerFormat? Chosen, BeerFormat Shown)>> ReadFormatsAsync(HttpClient friend)
    {
        var collection = await _adrien.ReadAsync<CollectionResponse>("/me/collection");
        var profile = await friend.ReadAsync<MemberProfileResponse>($"/members/{_name}");
        return [.. profile.Favorites.Select(favorite =>
            (collection.Beers.Single(beer => beer.Id == favorite.BeerId).FavoriteFormat, favorite.Format))];
    }

    private async Task ScanAsync(BeerId beer, BeerFormat format)
    {
        var code = await api.AddCodeAsync(beer);
        using var response = await _adrien.PostAsJsonAsync(
            new Uri("/me/scans", UriKind.Relative),
            new { scanId = Guid.CreateVersion7(), gtin = code.Value, format },
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    private async Task ChooseWithFormatAsync(BeerId beer, BeerFormat format)
    {
        using var response = await PutAsync([beer], [new(beer.Value, format)]);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task ChooseAsync(params BeerId[] beers)
    {
        using var response = await PutAsync(beers);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task<ErrorCode> RefusalOfAsync(IEnumerable<BeerId> beers, HttpStatusCode status)
    {
        using var response = await PutAsync(beers);
        return await RefusalOfAsync(response, status);
    }

    private static async Task<ErrorCode> RefusalOfAsync(HttpResponseMessage response, HttpStatusCode status)
    {
        response.StatusCode.Should().Be(status);
        return (await response.Content.ReadFromJsonAsync<ApiProblem>(
            ApiJson.Options,
            TestContext.Current.CancellationToken))!.Code;
    }

    private Task<HttpResponseMessage> PutAsync(
        IEnumerable<BeerId> beers,
        List<FavoriteFormatBody>? formats = null) => _adrien.PutAsJsonAsync(
        new Uri("/me/favorites", UriKind.Relative),
        new FavoritesBody([.. beers.Select(beer => beer.Value)], formats),
        ApiJson.Options,
        TestContext.Current.CancellationToken);

    private async Task SendAsync(HttpMethod method, BeerId beer, string path)
    {
        using var request = new HttpRequestMessage(method, $"/me/collection/{beer.Value}{path}");
        using var response = await _adrien.SendAsync(request, TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
