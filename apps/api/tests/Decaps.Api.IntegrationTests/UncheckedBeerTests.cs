using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class UncheckedBeerTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly TwoFriends _friends = new();
    private readonly Gtin _code = SampleCodes.Next();

    private Guid _beer;

    private string Name => $"Canular {_friends.Suffix}";

    private string Adrien => _friends.Adrien;

    private string Lucas => _friends.Lucas;

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await _friends.SignUpAsync(api);
        _beer = await AddAsync();
        await api.PhotographAsync(new BeerId(_beer), BeerFormat.Bottle33);
        await SendAsync(_friends.PhoneOfLucas, HttpMethod.Put, "/me/favorites", new { beers = new[] { _beer } });
        await SendAsync(_friends.PhoneOfLucas, HttpMethod.Post, $"/me/collection/{_beer}/recipients", new { recipients = new[] { Adrien }, word = "loved" });
        await SendAsync(_friends.PhoneOfAdrien, HttpMethod.Put, $"/me/wishes/{_beer}");
    }

    public ValueTask DisposeAsync()
    {
        _friends.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Hides_a_name_that_nobody_checked_from_the_others()
    {
        (await ReadNamesAsync(_friends.PhoneOfAdrien)).Should().OnlyContain(shown => shown.Name == null).And.HaveCount(6);
        (await SearchAsync(_friends.PhoneOfAdrien)).Should().BeEmpty();
    }

    [Fact]
    public async Task Names_who_completed_it_only_to_those_who_see_it()
    {
        await _friends.PhoneOfLucas.SuggestAsync(new BeerId(_beer), BeerField.AlcoholByVolume, "6.5");
        using var admin = await api.CreateAdminClientAsync();
        await admin.ApproveChangeAsync(new BeerId(_beer));

        (await ReadPageAsync(_friends.PhoneOfAdrien)).CompletedBy.Should().BeEmpty();
        (await ReadPageAsync(_friends.PhoneOfLucas)).CompletedBy.Should().Equal(Lucas);
    }

    [Fact]
    public async Task Hides_what_would_give_the_beer_away()
    {
        var brewery = await api.AddBreweryAsync();
        await api.InDatabaseAsync(async context =>
        {
            context.Add(new BeerInfo { BeerId = new BeerId(_beer), BreweryId = brewery });
            await context.SaveChangesAsync(Cancelled);
            return await context.Beers.Where(beer => beer.Id == new BeerId(_beer)).ExecuteUpdateAsync(
                beer => beer.SetProperty(known => known.Brand, "Canular").SetProperty(known => known.Style, BeerStyle.Ipa),
                Cancelled);
        });

        var page = await ReadPageAsync(_friends.PhoneOfAdrien);
        page.Should().BeEquivalentTo(new
        {
            Name = (string?)null,
            Brand = (string?)null,
            Variant = (string?)null,
            Style = (BeerStyle?)null,
            AlcoholByVolume = (decimal?)null,
            CatalogPhoto = (object?)null,
            Info = (object?)null,
            IsChecked = false,
        });
        page.CatalogPhotos.Should().BeEmpty();
        (await _friends.PhoneOfAdrien.ReadAsync<FriendBeerResponse[]>("/me/feed")).Should().ContainSingle().Which.CatalogPhoto.Should().BeNull();
        (await ReadCollectionAsync(_friends.PhoneOfAdrien)).Should().BeEquivalentTo(
            new
            {
                Style = (BeerStyle?)null,
                AlcoholByVolume = (decimal?)null,
                CatalogPhoto = (object?)null,
                CatalogPhotos = Array.Empty<object>(),
            });
        (await _friends.PhoneOfAdrien.ReadAsync<MemberProfileResponse>($"/members/{Lucas}")).Favorites
            .Should().ContainSingle().Which.CatalogPhoto.Should().BeNull();
        (await _friends.PhoneOfAdrien.ReadAsync<SentBeersResponse>("/me/sent-beers")).Received
            .Should().ContainSingle().Which.Beer.CatalogPhoto.Should().BeNull();
        (await _friends.PhoneOfAdrien.ReadAsync<WishedBeerResponse[]>("/me/wishes")).Should().ContainSingle().Which.CatalogPhoto.Should().BeNull();
        (await ReadPageAsync(_friends.PhoneOfLucas)).Should().BeEquivalentTo(new { Brand = "Canular", Style = BeerStyle.Ipa });
    }

    [Fact]
    public async Task Refuses_to_put_a_new_code_on_a_beer_whose_name_is_hidden()
    {
        using var form = SampleForms.ContentOf(
            SampleForms.Addition(Guid.CreateVersion7(), SampleCodes.Next().Value, beerId: _beer));

        using var added = await _friends.PhoneOfAdrien.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);

        added.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await ReadPageAsync(_friends.PhoneOfAdrien)).Name.Should().BeNull();
    }

    [Fact]
    public async Task Refuses_to_move_a_code_to_a_beer_whose_name_is_hidden()
    {
        await _friends.PhoneOfAdrien.ScanAsync(PostgresApiFixture.KnownCode, "can50");

        using var claimed = await _friends.PhoneOfAdrien.PostAsJsonAsync(
            new Uri($"/codes/{PostgresApiFixture.KnownCode}/claims", UriKind.Relative),
            new { beerId = _beer },
            Cancelled);

        claimed.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await ReadPageAsync(_friends.PhoneOfAdrien)).Name.Should().BeNull();
    }

    [Fact]
    public async Task Keeps_counting_a_beer_whose_name_is_hidden()
    {
        (await _friends.PhoneOfAdrien.ReadAsync<MemberProfileResponse>($"/members/{Lucas}")).BeerCount.Should().Be(1);
        var page = await ReadPageAsync(_friends.PhoneOfAdrien);
        page.Totals.MemberCount.Should().Be(1);
        page.Friends.Should().ContainSingle().Which.Username.Should().Be(Lucas);
    }

    [Fact]
    public async Task Shows_the_whole_beer_to_the_member_who_added_it()
    {
        (await ReadPageAsync(_friends.PhoneOfLucas)).Should().BeEquivalentTo(new { Name, Variant = "Cerise", AlcoholByVolume = 4.5m });
        (await SearchAsync(_friends.PhoneOfLucas)).Should().Equal(_beer);

        await SendAsync(_friends.PhoneOfLucas, HttpMethod.Delete, $"/me/collection/{_beer}");

        (await ReadPageAsync(_friends.PhoneOfLucas)).Name.Should().Be(Name);
    }

    [Fact]
    public async Task Shows_the_whole_beer_to_whoever_scans_its_code()
    {
        var scanned = (NotOwned)await _friends.PhoneOfAdrien.ReadAsync<ScanResponse>($"/codes/{_code.Value}");

        scanned.CatalogBeer.Should().BeEquivalentTo(new { Name, Variant = "Cerise", AlcoholByVolume = 4.5m });
        scanned.CatalogBeer.CatalogPhoto.Should().NotBeNull();
    }

    [Fact]
    public async Task Shows_the_name_everywhere_once_the_member_has_the_beer()
    {
        await _friends.PhoneOfAdrien.ScanAsync(_code.Value, "bottle33");

        (await ReadNamesAsync(_friends.PhoneOfAdrien)).Should().OnlyContain(shown => shown.Name == Name).And.HaveCount(4);
        (await SearchAsync(_friends.PhoneOfAdrien)).Should().Equal(_beer);
    }

    [Fact]
    public async Task Shows_the_name_to_everyone_once_the_beer_is_checked()
    {
        await api.InDatabaseAsync(async context =>
        {
            var addition = await context.Additions.SingleAsync(known => known.BeerId == new BeerId(_beer), Cancelled);
            addition.Approve(TimeProvider.System.GetUtcNow());
            return await context.SaveChangesAsync(Cancelled);
        });

        (await ReadNamesAsync(_friends.PhoneOfAdrien)).Should().OnlyContain(shown => shown.Name == Name).And.HaveCount(6);
        (await SearchAsync(_friends.PhoneOfAdrien)).Should().Equal(_beer);
        (await ReadPageAsync(_friends.PhoneOfAdrien)).CatalogPhoto.Should().NotBeNull();
    }

    [Fact]
    public async Task Keeps_showing_the_name_to_a_member_who_removed_the_beer()
    {
        await _friends.PhoneOfAdrien.ScanAsync(_code.Value, "bottle33");

        await SendAsync(_friends.PhoneOfAdrien, HttpMethod.Delete, $"/me/collection/{_beer}");

        (await ReadPageAsync(_friends.PhoneOfAdrien)).Name.Should().Be(Name);
    }

    private static async Task SendAsync(HttpClient member, HttpMethod method, string path, object? body = null)
    {
        using var request = new HttpRequestMessage(method, new Uri(path, UriKind.Relative));
        request.Content = body is null ? null : JsonContent.Create(body);
        using var answer = await member.SendAsync(request, Cancelled);
        answer.EnsureSuccessStatusCode();
    }

    private async Task<Guid> AddAsync()
    {
        using var form = SampleForms.ContentOf(SampleForms.Addition(Guid.CreateVersion7(), _code.Value, name: Name)
            .With(("variant", "Cerise"), ("alcoholByVolume", "4.5")));
        using var added = await _friends.PhoneOfLucas.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);
        added.EnsureSuccessStatusCode();
        return (await _friends.PhoneOfLucas.ReadAsync<CollectionResponse>("/me/collection")).Beers.Should().ContainSingle().Subject.Id;
    }

    private async Task<IReadOnlyList<(string Place, string? Name)>> ReadNamesAsync(HttpClient reader)
    {
        var profile = await reader.ReadAsync<MemberProfileResponse>($"/members/{Lucas}");
        var sent = await reader.ReadAsync<SentBeersResponse>("/me/sent-beers");
        return
        [
            ("page", (await ReadPageAsync(reader)).Name),
            ("collection", (await ReadCollectionAsync(reader)).Name),
            .. (await reader.ReadAsync<FriendBeerResponse[]>("/me/feed")).Select(added => ("feed", added.BeerName)),
            .. profile.Favorites.Select(favorite => ("favorites", favorite.BeerName)),
            .. sent.Received.Select(received => ("received", received.Beer.Name)),
            .. (await reader.ReadAsync<WishedBeerResponse[]>("/me/wishes")).Select(wished => ("wishes", wished.Name)),
        ];
    }

    private async Task<MemberBeerResponse> ReadCollectionAsync(HttpClient reader) =>
        (await reader.ReadAsync<MemberBeerResponse[]>($"/members/{Lucas}/collection")).Should().ContainSingle().Subject;

    private Task<BeerResponse> ReadPageAsync(HttpClient reader) => reader.ReadAsync<BeerResponse>($"/api/beers/{_beer}");

    private async Task<IEnumerable<Guid>> SearchAsync(HttpClient reader) =>
        (await reader.ReadAsync<BeerSuggestionResponse[]>($"/api/beers?search={_friends.Suffix}"))
            .Select(beer => beer.Id);
}
