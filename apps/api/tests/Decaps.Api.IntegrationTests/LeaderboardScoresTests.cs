using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Api.Friends;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Series;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class LeaderboardScoresTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private const string Friends = "/me/leaderboard";
    private const string World = "/me/leaderboard/world";
    private const string WorldRanks = "/me/leaderboard/world/ranks";

    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];

    private HttpClient _adrien = new();
    private HttpClient _lucas = new();

    private string Adrien => $"Adrien{_suffix}";

    private string Lucas => $"Lucas{_suffix}";

    public async ValueTask InitializeAsync()
    {
        _adrien = await api.CreateMemberClientAsync(name: Adrien);
        _lucas = await api.CreateMemberClientAsync(name: Lucas);
        await api.FollowAsync(Adrien, Lucas);
    }

    public ValueTask DisposeAsync()
    {
        _adrien.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Counts_nothing_for_a_member_without_a_beer()
    {
        (await ScoresOfAsync(Lucas)).Should().Be(new ScoresResponse(0, 0, 0, 0, 0, 0, 0, 0));
    }

    [Fact]
    public async Task Counts_the_beers_the_formats_the_styles_and_the_level()
    {
        var (stout, other, unknown) = (
            await AddStyledBeerAsync(BeerStyle.Stout),
            await AddStyledBeerAsync(BeerStyle.Stout),
            await AddStyledBeerAsync(style: null));
        await api.CollectAsync(Lucas, [stout, other, unknown]);
        await AddFormatAsync(Lucas, stout, BeerFormat.Bottle33);

        (await ScoresOfAsync(Lucas)).Should().BeEquivalentTo(new { Beers = 3, Formats = 4, Styles = 1 });
        (await ScoresOfAsync(Lucas)).Level.Should().Be(
            (await _adrien.ReadAsync<MemberProfileResponse>($"/members/{Lucas}")).Level);
    }

    [Fact]
    public async Task Counts_a_brewery_and_a_country_once()
    {
        var (belgian, sameCountry, french) = (
            await AddBreweryAsync(Country.Be),
            await AddBreweryAsync(Country.Be),
            await AddBreweryAsync(Country.Fr));
        await api.CollectAsync(
            Lucas,
            [
                await AddBrewedBeerAsync(belgian),
                await AddBrewedBeerAsync(belgian),
                await AddBrewedBeerAsync(sameCountry),
                await AddBrewedBeerAsync(french),
                await api.AddBeerAsync(),
            ]);

        (await ScoresOfAsync(Lucas)).Should().BeEquivalentTo(new { Breweries = 3, Countries = 2 });
    }

    [Fact]
    public async Task Counts_an_album_once_every_beer_that_it_shows_is_found()
    {
        BeerId[] beers = [await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync()];
        var toCheck = await api.AddBeerAsync();
        await api.AddNewBeerToCheckAsync(toCheck);
        await WriteSeriesAsync(beers[..2]);
        await WriteSeriesAsync(beers);
        await WriteSeriesAsync(beers[0], beers[1], toCheck);
        await WriteSeriesAsync(beers[0], toCheck);

        await api.CollectAsync(Lucas, beers[..1]);
        (await ScoresOfAsync(Lucas)).Series.Should().Be(0);
        await api.CollectAsync(Lucas, beers[1..2]);

        (await ScoresOfAsync(Lucas)).Series.Should().Be(2);
    }

    [Fact]
    public async Task Counts_the_beers_that_nobody_had_before_and_forgets_the_removed_ones()
    {
        var code = await api.AddCodeAsync(await api.AddBeerAsync());
        await _lucas.ScanAsync(code.Value);
        await _adrien.ScanAsync(code.Value);

        (await ScoresOfAsync(Lucas)).Discoveries.Should().Be(1);
        (await ScoresOfAsync(Adrien)).Discoveries.Should().Be(0);

        var beer = (await _lucas.ReadAsync<CollectionResponse>("/me/collection")).Beers.Single();
        using var removed = await _lucas.DeleteAsync(
            new Uri($"/me/collection/{beer.Id}", UriKind.Relative),
            TestContext.Current.CancellationToken);
        removed.EnsureSuccessStatusCode();
        (await ScoresOfAsync(Lucas)).Discoveries.Should().Be(0);
    }

    [Fact]
    public async Task Ranks_the_world_by_the_chosen_statistic()
    {
        var beer = await api.AddBeerAsync();
        await api.CollectAsync(Adrien, [beer]);
        await AddFormatAsync(Adrien, beer, BeerFormat.Bottle33);
        await AddFormatAsync(Adrien, beer, BeerFormat.Bottle75);
        await api.CollectAsync(Lucas, [beer, await api.AddBeerAsync()]);

        (await OrderInTheWorldAsync(World)).Should().Equal(Lucas, Adrien);
        (await OrderInTheWorldAsync($"{World}?by=formats")).Should().Equal(Adrien, Lucas);
        (await OrderInTheWorldAsync($"{World}?by=breweries")).Should().BeEmpty();
    }

    [Theory]
    [InlineData("liters")]
    [InlineData("99")]
    public async Task Refuses_an_unknown_statistic(string statistic)
    {
        using var response = await _adrien.GetAsync(
            new Uri($"{World}?by={statistic}", UriKind.Relative),
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Tells_the_rank_of_the_reader_in_the_world_for_every_statistic()
    {
        await api.CollectAsync(Adrien, [await api.AddBeerAsync()]);
        await api.CollectAsync(Lucas, [await api.AddBeerAsync(), await api.AddBeerAsync()]);

        var ranks = await _adrien.ReadAsync<WorldRanksResponse>(WorldRanks);

        foreach (var statistic in Enum.GetValues<LeaderboardStatistic>())
        {
            var places = await _adrien.ReadAsync<WorldPlaceResponse[]>($"{World}?by={NameOf(statistic)}");
            RankIn(ranks, statistic).Should().Be(places.SingleOrDefault(place => place.IsYou)?.Rank);
        }

        ranks.Beers.Should().BeGreaterThan(1);
        ranks.Breweries.Should().BeNull();
    }

    [Fact]
    public async Task Tells_no_rank_to_a_member_who_left_the_world()
    {
        await api.CollectAsync(Adrien, [await api.AddBeerAsync()]);
        using var left = await _adrien.PatchAsJsonAsync(
            new Uri("/me", UriKind.Relative),
            new { inWorldLeaderboard = false },
            TestContext.Current.CancellationToken);
        left.EnsureSuccessStatusCode();

        (await _adrien.ReadAsync<WorldRanksResponse>(WorldRanks)).Beers.Should().BeNull();
    }

    private static string NameOf(LeaderboardStatistic statistic) =>
        JsonNamingPolicy.CamelCase.ConvertName(statistic.ToString());

    private static int? RankIn(WorldRanksResponse ranks, LeaderboardStatistic statistic) =>
        (int?)typeof(WorldRanksResponse).GetProperty(statistic.ToString())!.GetValue(ranks);

    private async Task<ScoresResponse> ScoresOfAsync(string username) =>
        (await _adrien.ReadAsync<PileResponse[]>(Friends)).Single(pile => pile.Username == username).Scores;

    private async Task<IEnumerable<string>> OrderInTheWorldAsync(string path) =>
        (await _adrien.ReadAsync<WorldPlaceResponse[]>(path))
            .Select(place => place.Username)
            .Where(username => username == Adrien || username == Lucas);

    private async Task<BeerId> AddStyledBeerAsync(BeerStyle? style)
    {
        var id = new BeerId(Guid.CreateVersion7());
        await SaveAsync(new Beer { Id = id, Name = "Postiche Nuit", Style = style });
        return id;
    }

    private async Task<BreweryId> AddBreweryAsync(Country country)
    {
        var id = new BreweryId(Guid.CreateVersion7());
        await SaveAsync(Brewery.Describe(id, $"Brasserie {id.Value}", country, city: null, foundedIn: null, story: null)!);
        return id;
    }

    private async Task<BeerId> AddBrewedBeerAsync(BreweryId brewery)
    {
        var beer = await api.AddBeerAsync();
        await SaveAsync(new BeerInfo { BeerId = beer, BreweryId = brewery });
        return beer;
    }

    private Task<int> WriteSeriesAsync(params BeerId[] beers)
    {
        var id = new SeriesId(Guid.CreateVersion7());
        return SaveAsync(BeerSeries.Compose(
            id,
            SeriesCategory.Theme,
            SeriesTitle.Name($"Les bavardes {id.Value.ToString("N")[^12..]}", "The chatty ones")!,
            story: null,
            beers,
            DateTimeOffset.UtcNow)!);
    }

    private Task<int> AddFormatAsync(string username, BeerId beer, BeerFormat format) => api.InDatabaseAsync(async context =>
    {
        Username.TryCreate(username, out var known);
        var member = await context.Members.SingleAsync(
            candidate => candidate.Username == known,
            TestContext.Current.CancellationToken);
        var collected = await context.CollectedBeers.SingleAsync(
            owned => owned.MemberId == member.Id && owned.BeerId == beer,
            TestContext.Current.CancellationToken);
        collected.Add(new BeerScan(new ScanId(Guid.CreateVersion7()), SampleCodes.Next(), format, DateTimeOffset.UtcNow));
        return await context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });

    private Task<int> SaveAsync(object entity) => api.InDatabaseAsync(context =>
    {
        context.Add(entity);
        return context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });
}
