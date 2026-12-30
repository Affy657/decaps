using AwesomeAssertions;
using Decaps.Api.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Series;
using Microsoft.EntityFrameworkCore;
using ModelContextProtocol.Client;
using static Decaps.Api.IntegrationTests.ClaudeCalls;

namespace Decaps.Api.IntegrationTests;

public sealed class SeriesToolsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Writes_a_series_then_rewrites_it_whole()
    {
        var (first, second, third) = (await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync());
        await using var claude = await ConnectAsync(api);
        var title = NewTitle();

        var id = Read<NewSeries>(await CallAsync(claude, "add_series", Written(title, [second, first]))).SeriesId;
        var added = await FindAsync(claude, id);
        added.TitleFrench.Should().Be(title);
        added.Category.Should().Be(SeriesCategory.Brand);
        added.StoryFrench.Should().BeNull();
        added.Beers.Select(beer => beer.Id).Should().Equal(second.Value, first.Value);

        var next = Written(title, [first, third, second]);
        next["seriesId"] = id;
        next["category"] = "style";
        next["storyFrench"] = "Trois têtes connues.";
        next["storyEnglish"] = "Three familiar faces.";
        await CallAsync(claude, "replace_series", next);

        var rewritten = await FindAsync(claude, id);
        rewritten.StoryEnglish.Should().Be("Three familiar faces.");
        rewritten.Category.Should().Be(SeriesCategory.Style);
        rewritten.Beers.Select(beer => beer.Id).Should().Equal(first.Value, third.Value, second.Value);

        next.Remove("storyFrench");
        next.Remove("storyEnglish");
        await CallAsync(claude, "replace_series", next);
        (await FindAsync(claude, id)).StoryFrench.Should().BeNull();
    }

    [Fact]
    public async Task Dates_a_beer_from_the_day_it_joins_a_series()
    {
        var (first, second, late) = (await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync());
        await using var claude = await ConnectAsync(api);
        var title = NewTitle();
        var id = Read<NewSeries>(await CallAsync(claude, "add_series", Written(title, [first, second]))).SeriesId;
        var next = Written(title, [late, first, second]);
        next["seriesId"] = id;

        var rewrittenAfter = DateTimeOffset.UtcNow;
        await CallAsync(claude, "replace_series", next);

        var beers = await api.InDatabaseAsync(context => context.Series.AsNoTracking()
            .Where(series => series.Id == new SeriesId(id))
            .SelectMany(series => series.Beers)
            .ToListAsync(TestContext.Current.CancellationToken));
        beers.Where(beer => beer.JoinedAt >= rewrittenAfter).Select(beer => beer.BeerId).Should().Equal(late);
    }

    [Fact]
    public async Task Shows_a_beer_that_nobody_checked_yet_with_the_others()
    {
        var (known, toCheck) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await api.AddNewBeerToCheckAsync(toCheck);
        await using var claude = await ConnectAsync(api);

        var id = Read<NewSeries>(await CallAsync(claude, "add_series", Written(NewTitle(), [known, toCheck]))).SeriesId;

        (await FindAsync(claude, id)).Beers.Select(beer => (beer.Id, beer.IsChecked))
            .Should().Equal((known.Value, true), (toCheck.Value, false));
    }

    [Fact]
    public async Task Deletes_a_series_and_leaves_its_beers()
    {
        var (first, second) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await using var claude = await ConnectAsync(api);
        var id = Read<NewSeries>(await CallAsync(claude, "add_series", Written(NewTitle(), [first, second]))).SeriesId;

        await CallAsync(claude, "delete_series", new() { ["seriesId"] = id });

        (await ListAsync(claude)).Should().NotContain(series => series.Id == id);
        await CallAsync(claude, "read_beer", new() { ["beerId"] = first.Value });
        await RefuseAsync(claude, "delete_series", new() { ["seriesId"] = id }, "No series has this id.");
    }

    [Fact]
    public async Task Moves_several_series_to_a_category_and_changes_nothing_else()
    {
        BeerId[] beers = [await api.AddBeerAsync(), await api.AddBeerAsync()];
        await using var claude = await ConnectAsync(api);
        var (first, second, untouched) = (await AddAsync(claude, beers), await AddAsync(claude, beers), await AddAsync(claude, beers));
        var before = await FindAsync(claude, first);

        await CallAsync(claude, "move_series", Moved("region", first, second));

        (await FindAsync(claude, first)).Should().BeEquivalentTo(before with { Category = SeriesCategory.Region });
        (await FindAsync(claude, second)).Category.Should().Be(SeriesCategory.Region);
        (await FindAsync(claude, untouched)).Category.Should().Be(SeriesCategory.Brand);
    }

    [Fact]
    public async Task Moves_no_series_when_one_of_them_does_not_exist()
    {
        BeerId[] beers = [await api.AddBeerAsync(), await api.AddBeerAsync()];
        await using var claude = await ConnectAsync(api);
        var known = await AddAsync(claude, beers);

        await RefuseAsync(claude, "move_series", Moved("region", known, Guid.CreateVersion7()), "No series has this id.");

        (await FindAsync(claude, known)).Category.Should().Be(SeriesCategory.Brand);
    }

    [Fact]
    public async Task Says_why_a_series_is_refused()
    {
        var (first, second) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await using var claude = await ConnectAsync(api);
        var title = NewTitle();
        await CallAsync(claude, "add_series", Written(title, [first, second]));

        await RefuseAsync(
            claude,
            "add_series",
            Written(title, [first, second]),
            "Another series already has this title in French.");
        await RefuseAsync(
            claude,
            "add_series",
            Written(NewTitle(), [first, new BeerId(Guid.CreateVersion7())]),
            "One of these ids is not a beer of the catalog.");
        await RefuseAsync(
            claude,
            "add_series",
            Written(NewTitle(), [first, first]),
            "A series has 2 to 24 beers, each of them once.");
        await RefuseAsync(
            claude,
            "add_series",
            Written(new string('a', 41), [first, second]),
            "Give a title in French and in English, 40 characters at most each.");
        var halfTold = Written(NewTitle(), [first, second]);
        halfTold["storyEnglish"] = "Alone.";
        await RefuseAsync(
            claude,
            "add_series",
            halfTold,
            "Give the story in French and in English, 600 characters at most each, on one line.");
        var unknown = Written(NewTitle(), [first, second]);
        unknown["seriesId"] = Guid.CreateVersion7();
        await RefuseAsync(claude, "replace_series", unknown, "No series has this id.");
    }

    private static string NewTitle() => $"Série {Guid.CreateVersion7().ToString("N")[^12..]}";

    private static Dictionary<string, object?> Written(string title, BeerId[] beers) => new()
    {
        ["category"] = "brand",
        ["titleFrench"] = title,
        ["titleEnglish"] = title,
        ["beerIds"] = beers.Select(beer => beer.Value).ToArray(),
    };

    private static Dictionary<string, object?> Moved(string category, params Guid[] series) =>
        new() { ["category"] = category, ["seriesIds"] = series };

    private static async Task<Guid> AddAsync(McpClient claude, BeerId[] beers) =>
        Read<NewSeries>(await CallAsync(claude, "add_series", Written(NewTitle(), beers))).SeriesId;

    private static async Task<ListedSeries[]> ListAsync(McpClient claude) =>
        Read<ListedSeries[]>(await CallAsync(claude, "list_series"));

    private static async Task<ListedSeries> FindAsync(McpClient claude, Guid id) =>
        (await ListAsync(claude)).Single(series => series.Id == id);
}
