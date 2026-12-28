using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.CatalogGaps;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Tests;

namespace Decaps.Api.IntegrationTests;

public sealed class CatalogGapsEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static readonly object Story = new { french = "Née d'une blague.", english = "Born as a joke." };

    private HttpClient _admin = new();

    public async ValueTask InitializeAsync() => _admin = await api.CreateAdminClientAsync();

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Lists_a_beer_with_what_it_misses()
    {
        var beer = await api.AddBeerAsync();
        await api.AddCodeAsync(beer);
        using var owner = await api.CreateMemberClientAsync(collected: beer);

        (await FindBeerAsync(beer)).Should().BeEquivalentTo(new BeerToCompleteResponse(
            beer.Value,
            "Postiche Lune",
            BeerColor.Brown,
            CatalogPhoto: null,
            MemberCount: 1,
            ToCheck: false,
            IsBlank: true,
            [BeerGap.Style, BeerGap.AlcoholByVolume, BeerGap.Format, BeerGap.Photo, BeerGap.Brewery, BeerGap.Story]));
    }

    [Fact]
    public async Task Marks_a_beer_that_an_admin_has_not_checked_yet()
    {
        var beer = await api.AddBeerAsync();
        BeerName.TryCreate("Postiche Lune", out var name);
        var submission = new Submission(
            await api.JoinAsync(),
            SampleCodes.Next(),
            BeerFormat.Can50,
            api.Photos.Add(SamplePhotos.Jpeg(1200, 1600)),
            TimeProvider.System.GetUtcNow());
        await api.InDatabaseAsync(context =>
        {
            context.Add(Addition.OfNewBeer(submission, beer, name));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });

        (await FindBeerAsync(beer))!.ToCheck.Should().BeTrue();
    }

    [Fact]
    public async Task Forgets_a_beer_once_everything_is_filled()
    {
        var beer = await api.AddBeerAsync();
        var brewery = await api.AddBreweryAsync();
        await api.PhotographAsync(beer);
        await SendAsync(
            $"/admin/beers/{beer.Value}",
            new { name = "Postiche Lune", brand = "Postiche", variant = "Lune", style = "ipa", color = "brown", alcoholByVolume = 6 });

        await SendAsync($"/admin/beers/{beer.Value}/info", new { story = Story });
        (await FindBeerAsync(beer))!.Gaps.Should().Equal(BeerGap.Brewery);

        await SendAsync($"/admin/beers/{beer.Value}/info", new { brewery = brewery.Value });
        (await FindBeerAsync(beer))!.Gaps.Should().Equal(BeerGap.Story);

        await SendAsync($"/admin/beers/{beer.Value}/info", new { brewery = brewery.Value, story = Story });
        (await FindBeerAsync(beer)).Should().BeNull();
    }

    [Fact]
    public async Task Lists_a_brewery_with_what_it_misses_until_it_is_filled()
    {
        var brewery = await api.AddBreweryAsync();
        await SendAsync($"/admin/beers/{(await api.AddBeerAsync()).Value}/info", new { brewery = brewery.Value });

        (await FindBreweryAsync(brewery)).Should().BeEquivalentTo(new BreweryToCompleteResponse(
            brewery.Value,
            $"Brasserie {brewery.Value}",
            Country.Be,
            City: null,
            BeerCount: 1,
            IsBlank: true,
            [BreweryGap.City, BreweryGap.FoundedIn, BreweryGap.Story]));

        await SendAsync(
            $"/admin/breweries/{brewery.Value}",
            new { name = $"Brasserie {brewery.Value}", country = "be", city = "Lille", foundedIn = 1987, story = Story });
        (await FindBreweryAsync(brewery)).Should().BeNull();
    }

    private async Task<BeerToCompleteResponse?> FindBeerAsync(BeerId beer) =>
        (await ReadAsync()).Beers.SingleOrDefault(found => found.Id == beer.Value);

    private async Task<BreweryToCompleteResponse?> FindBreweryAsync(BreweryId brewery) =>
        (await ReadAsync()).Breweries.SingleOrDefault(found => found.Id == brewery.Value);

    private Task<CatalogGapsResponse> ReadAsync() => _admin.ReadAsync<CatalogGapsResponse>("/admin/catalog-gaps");

    private async Task SendAsync(string path, object body)
    {
        using var answer = await _admin.PutAsJsonAsync(
            new Uri(path, UriKind.Relative),
            body,
            TestContext.Current.CancellationToken);
        answer.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
