using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.CatalogGaps;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class CatalogGapsEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private static readonly object Story = new { french = "Née d'une blague.", english = "Born as a joke." };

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
            AddedAt: null,
            ToCheck: false,
            IsBlank: true,
            [BeerGap.Style, BeerGap.AlcoholByVolume, BeerGap.Format, BeerGap.Photo, BeerGap.Brewery, BeerGap.Story]));
    }

    [Fact]
    public async Task Marks_a_beer_that_an_admin_has_not_checked_yet()
    {
        var beer = await api.AddBeerAsync();
        await api.AddNewBeerToCheckAsync(beer);

        (await FindBeerAsync(beer))!.ToCheck.Should().BeTrue();
    }

    [Fact]
    public async Task Says_when_a_member_added_a_beer_even_once_it_is_checked()
    {
        var beer = await api.AddBeerAsync();
        var addition = await api.AddNewBeerToCheckAsync(beer);
        await SendAsync($"/admin/additions/{addition.Id.Value}/approval", new { });

        var found = await FindBeerAsync(beer);

        found!.ToCheck.Should().BeFalse();
        found.AddedAt.Should().BeCloseTo(addition.AddedAt, TimeSpan.FromMilliseconds(1));
    }

    [Fact]
    public async Task Sets_apart_a_beer_written_ahead_until_a_member_has_it()
    {
        var beer = await api.AddBeerAsync();
        await api.InDatabaseAsync(context => context.Beers
            .Where(known => known.Id == beer)
            .ExecuteUpdateAsync(
                change => change.SetProperty(known => known.IsWrittenAhead, true),
                TestContext.Current.CancellationToken));

        var waiting = await ReadAsync();
        waiting.ToFind.Should().ContainSingle(found => found.Id == beer.Value);
        waiting.Beers.Should().NotContain(found => found.Id == beer.Value);

        using var finder = await api.CreateMemberClientAsync(collected: beer);

        var found = await ReadAsync();
        found.ToFind.Should().NotContain(known => known.Id == beer.Value);
        found.Beers.Should().ContainSingle(known => known.Id == beer.Value);
    }

    [Fact]
    public async Task Forgets_a_beer_once_everything_is_filled()
    {
        var beer = await api.AddBeerAsync();
        var brewery = await api.AddBreweryAsync();
        await api.PhotographAsync(beer);
        await api.InDatabaseAsync(context =>
        {
            context.Add(BeerCode.OfPack(SampleCodes.Next(), beer));
            context.Add(BeerCode.Of(SampleCodes.Next(), beer, BeerFormat.Can50, volumeCentiliters: 50));
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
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
            [BreweryGap.City, BreweryGap.FoundedIn, BreweryGap.Story, BreweryGap.Coordinates]));

        await SendAsync(
            $"/admin/breweries/{brewery.Value}",
            new
            {
                name = $"Brasserie {brewery.Value}",
                country = "be",
                city = "Lille",
                foundedIn = 1987,
                story = Story,
                coordinates = new { latitude = 50.63, longitude = 3.06 },
            });
        (await FindBreweryAsync(brewery)).Should().BeNull();
    }

    private async Task<BeerToCompleteResponse?> FindBeerAsync(BeerId beer) =>
        (await ReadAsync()).Beers.SingleOrDefault(found => found.Id == beer.Value);

    private async Task<BreweryToCompleteResponse?> FindBreweryAsync(BreweryId brewery) =>
        (await ReadAsync()).Breweries.SingleOrDefault(found => found.Id == brewery.Value);

    private async Task<CatalogGapsResponse> ReadAsync()
    {
        using var admin = await api.CreateAdminClientAsync();
        return await admin.ReadAsync<CatalogGapsResponse>("/admin/catalog-gaps");
    }

    private async Task SendAsync(string path, object body)
    {
        using var admin = await api.CreateAdminClientAsync();
        using var answer = await admin.PutAsJsonAsync(
            new Uri(path, UriKind.Relative),
            body,
            TestContext.Current.CancellationToken);
        answer.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
