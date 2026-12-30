using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Beers;
using Decaps.Api.Breweries;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class BreweryEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly object Story = new { french = "Née d'une blague.", english = "Born as a joke." };

    private static readonly CoordinatesBody Lille = new(50.63297m, 3.05858m);

    private HttpClient _admin = new();

    public async ValueTask InitializeAsync() => _admin = await api.CreateAdminClientAsync();

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_a_brewery_with_its_beers()
    {
        var brewery = await AddBreweryAsync("Brasserie du Canular", "Bruxelles", 1987, Story);
        var (first, second) = (await BrewAsync(brewery), await BrewAsync(brewery));
        await BrewAsync(await AddBreweryAsync("Brasserie Postiche"));
        using var member = await api.CreateMemberClientAsync();

        var shown = await member.ReadAsync<BreweryPageResponse>($"/breweries/{brewery}");

        shown.Should().BeEquivalentTo(new BreweryPageResponse(
            brewery,
            "Brasserie du Canular",
            Country.Be,
            "Bruxelles",
            1987,
            new StoryTexts("Née d'une blague.", "Born as a joke."),
            [first.Value, second.Value],
            Logo: null));
    }

    [Fact]
    public async Task Counts_a_beer_to_check_for_those_who_have_it_only()
    {
        var brewery = await AddBreweryAsync("Brasserie de l'Attente");
        var beer = await BrewAsync(brewery);
        await api.AddNewBeerToCheckAsync(beer);
        using var owner = await api.CreateMemberClientAsync(collected: beer);
        using var other = await api.CreateMemberClientAsync();

        (await owner.ReadAsync<BreweryPageResponse>($"/breweries/{brewery}")).Beers.Should().Equal(beer.Value);
        (await other.ReadAsync<BreweryPageResponse>($"/breweries/{brewery}")).Beers.Should().BeEmpty();
    }

    [Fact]
    public async Task Maps_the_breweries_whose_beers_the_member_can_see()
    {
        var placed = await AddBreweryAsync("Brasserie de la Carte", "Lille", coordinates: Lille);
        var lost = await AddBreweryAsync("Brasserie Égarée");
        var waiting = await AddBreweryAsync("Brasserie en Attente");
        var (first, second) = (await BrewAsync(placed), await BrewAsync(placed));
        var (other, toCheck) = (await BrewAsync(lost), await BrewAsync(waiting));
        await api.AddNewBeerToCheckAsync(toCheck);
        using var member = await api.CreateMemberClientAsync();
        using var owner = await api.CreateMemberClientAsync(collected: toCheck);
        MappedBreweryResponse[] shown =
        [
            new(placed, "Brasserie de la Carte", Country.Be, "Lille", Lille, [first.Value, second.Value], Logo: null),
            new(lost, "Brasserie Égarée", Country.Be, City: null, Coordinates: null, [other.Value], Logo: null),
        ];

        (await ReadMapAsync(member)).Should().BeEquivalentTo(shown, options => options.WithStrictOrdering());
        (await ReadMapAsync(owner)).Should().BeEquivalentTo(
            [.. shown, new MappedBreweryResponse(waiting, "Brasserie en Attente", Country.Be, City: null, Coordinates: null, [toCheck.Value], Logo: null)]);

        async Task<MappedBreweryResponse[]> ReadMapAsync(HttpClient reader) =>
            [.. (await reader.ReadAsync<MappedBreweryResponse[]>("/breweries"))
                .Where(brewery => brewery.Id == placed || brewery.Id == lost || brewery.Id == waiting)];
    }

    [Fact]
    public async Task Leaves_out_a_brewery_without_a_beer_to_show()
    {
        var empty = await AddBreweryAsync("Brasserie à Sec");
        using var member = await api.CreateMemberClientAsync();

        (await member.ReadAsync<MappedBreweryResponse[]>("/breweries"))
            .Should().NotContain(brewery => brewery.Id == empty);
    }

    [Fact]
    public async Task Refuses_a_brewery_out_of_this_world() =>
        await SendAsync(
            $"/admin/breweries/{Guid.CreateVersion7()}",
            new { name = "Brasserie de la Lune", country = "be", coordinates = new CoordinatesBody(91, 0) },
            HttpStatusCode.BadRequest);

    [Fact]
    public async Task Does_not_find_an_unknown_brewery()
    {
        using var member = await api.CreateMemberClientAsync();

        var problem = await member.ReadAsync<ApiProblem>($"/breweries/{Guid.CreateVersion7()}", HttpStatusCode.NotFound);

        problem.Code.Should().Be(ErrorCode.Unexpected);
    }

    [Fact]
    public async Task Tells_the_brewery_and_the_story_of_a_beer()
    {
        var brewery = await AddBreweryAsync("Brasserie des Fariboles");
        var beer = await api.AddBeerAsync();
        using var member = await api.CreateMemberClientAsync();
        (await member.ReadAsync<BeerResponse>($"/api/beers/{beer.Value}")).Info.Should().BeNull();

        await InformAsync(beer, new { brewery, story = Story });

        (await member.ReadAsync<BeerResponse>($"/api/beers/{beer.Value}")).Info.Should().Be(new BeerInfoResponse(
            new BreweryResponse(brewery, "Brasserie des Fariboles", Country.Be),
            new StoryTexts("Née d'une blague.", "Born as a joke.")));
    }

    [Fact]
    public async Task Tells_a_story_without_a_brewery()
    {
        var beer = await api.AddBeerAsync();
        using var member = await api.CreateMemberClientAsync();

        await InformAsync(beer, new { story = Story });

        var info = (await member.ReadAsync<BeerResponse>($"/api/beers/{beer.Value}")).Info;
        info!.Brewery.Should().BeNull();
        info.Story.Should().NotBeNull();
    }

    [Fact]
    public async Task Lists_the_breweries_by_name()
    {
        await AddBreweryAsync("Zythologie Fictive");
        var first = await AddBreweryAsync("abbaye Imaginaire", "Lille", 1850, Story, Lille);

        var known = await _admin.ReadAsync<BreweryEntryResponse[]>("/admin/breweries");

        known[0].Should().Be(new BreweryEntryResponse(
            first,
            "abbaye Imaginaire",
            Country.Be,
            "Lille",
            1850,
            new StoryTexts("Née d'une blague.", "Born as a joke."),
            Lille,
            Logo: null));
        known[^1].Name.Should().Be("Zythologie Fictive");
    }

    [Fact]
    public async Task Corrects_a_brewery()
    {
        var brewery = await AddBreweryAsync("Brasserie Sornete", "Lille", 1850, Story);
        using var member = await api.CreateMemberClientAsync();

        await SendAsync($"/admin/breweries/{brewery}", new { name = "Brasserie Sornette", country = "fr" });

        (await member.ReadAsync<BreweryPageResponse>($"/breweries/{brewery}")).Should().BeEquivalentTo(
            new BreweryPageResponse(brewery, "Brasserie Sornette", Country.Fr, City: null, FoundedIn: null, Story: null, [], Logo: null));

        await SendAsync($"/admin/breweries/{brewery}", new { name = "Brasserie Sornette", country = "fr", story = Story });

        (await member.ReadAsync<BreweryPageResponse>($"/breweries/{brewery}")).Story.Should().NotBeNull();
    }

    [Fact]
    public async Task Refuses_a_second_brewery_of_the_same_name()
    {
        await AddBreweryAsync("Brasserie Éphémère");

        var answer = await SendAsync(
            $"/admin/breweries/{Guid.CreateVersion7()}",
            new { name = "brasserie ephemere", country = "be" },
            HttpStatusCode.Conflict);

        answer!.Code.Should().Be(ErrorCode.BreweryNameTaken);
    }

    [Theory]
    [InlineData(" ", "Née d'une blague.")]
    [InlineData("Brasserie du Vide", " ")]
    public async Task Refuses_a_brewery_that_makes_no_sense(string name, string french) =>
        await SendAsync(
            $"/admin/breweries/{Guid.CreateVersion7()}",
            new { name, country = "be", story = new { french, english = "Born as a joke." } },
            HttpStatusCode.BadRequest);

    [Fact]
    public async Task Gives_the_info_of_a_beer_to_the_admin_and_takes_it_back()
    {
        var brewery = await AddBreweryAsync("Brasserie du Retour");
        var beer = await BrewAsync(brewery);

        var entry = await _admin.ReadAsync<CatalogBeerResponse>($"/admin/beers/{beer.Value}");
        entry.Info.Should().Be(new CatalogInfoResponse(brewery, Story: null));

        await InformAsync(beer, new { brewery = (Guid?)null, story = Story });
        (await _admin.ReadAsync<CatalogBeerResponse>($"/admin/beers/{beer.Value}")).Info.Should().Be(
            new CatalogInfoResponse(Brewery: null, new StoryTexts("Née d'une blague.", "Born as a joke.")));

        await InformAsync(beer, new { });
        (await _admin.ReadAsync<CatalogBeerResponse>($"/admin/beers/{beer.Value}")).Info.Should().BeNull();
        await InformAsync(beer, new { });
    }

    [Fact]
    public async Task Refuses_the_info_of_an_unknown_beer_or_of_an_unknown_brewery()
    {
        var beer = await api.AddBeerAsync();
        var unknown = Guid.CreateVersion7();

        await SendAsync($"/admin/beers/{unknown}/info", new { story = Story }, HttpStatusCode.NotFound);
        await SendAsync($"/admin/beers/{beer.Value}/info", new { brewery = unknown }, HttpStatusCode.NotFound);
        await SendAsync(
            $"/admin/beers/{beer.Value}/info",
            new { story = new { french = "", english = "" } },
            HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Fills_the_info_of_the_kept_beer_with_the_one_of_its_duplicate()
    {
        var (brewery, other) = (await AddBreweryAsync("Brasserie Gardée"), await AddBreweryAsync("Brasserie Perdue"));
        var (kept, duplicate, bare) = (await BrewAsync(brewery), await api.AddBeerAsync(), await api.AddBeerAsync());
        await InformAsync(duplicate, new { brewery = other, story = Story });

        await _admin.MergeAsync(kept, duplicate);
        var info = (await _admin.ReadAsync<CatalogBeerResponse>($"/admin/beers/{kept.Value}")).Info;
        info!.Brewery.Should().Be(brewery);
        info.Story.Should().NotBeNull();

        await _admin.MergeAsync(bare, kept);
        (await _admin.ReadAsync<CatalogBeerResponse>($"/admin/beers/{bare.Value}")).Info.Should().Be(info);
    }

    [Fact]
    public async Task Forgets_the_info_of_a_beer_that_is_deleted()
    {
        var beer = await BrewAsync(await AddBreweryAsync("Brasserie Oubliée"));

        using var answer = await _admin.DeleteAsync(
            new Uri($"/admin/beers/{beer.Value}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        answer.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await api.InDatabaseAsync(context => context.BeerInfos.AnyAsync(
            info => info.BeerId == beer,
            TestContext.Current.CancellationToken))).Should().BeFalse();
    }

    private async Task<Guid> AddBreweryAsync(
        string name,
        string? city = null,
        int? foundedIn = null,
        object? story = null,
        CoordinatesBody? coordinates = null)
    {
        var id = Guid.CreateVersion7();
        await SendAsync($"/admin/breweries/{id}", new { name, country = "be", city, foundedIn, story, coordinates });
        return id;
    }

    private async Task<BeerId> BrewAsync(Guid brewery)
    {
        var beer = await api.AddBeerAsync();
        await InformAsync(beer, new { brewery });
        return beer;
    }

    private async Task InformAsync(BeerId beer, object info) =>
        await SendAsync($"/admin/beers/{beer.Value}/info", info);

    private async Task<ApiProblem?> SendAsync(string path, object body, HttpStatusCode expected = HttpStatusCode.NoContent)
    {
        using var answer = await _admin.PutAsJsonAsync(
            new Uri(path, UriKind.Relative),
            body,
            TestContext.Current.CancellationToken);
        answer.StatusCode.Should().Be(expected);
        return expected == HttpStatusCode.NoContent
            ? null
            : await answer.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, TestContext.Current.CancellationToken);
    }
}
