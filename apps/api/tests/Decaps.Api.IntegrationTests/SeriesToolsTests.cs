using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Assistants;
using Decaps.Api.Errors;
using Decaps.Domain.Beers;
using ModelContextProtocol.Client;
using static Decaps.Api.IntegrationTests.ClaudeTools;

namespace Decaps.Api.IntegrationTests;

public sealed class SeriesToolsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Writes_a_series_then_rewrites_it_whole()
    {
        var (first, second, third) = (await api.AddBeerAsync(), await api.AddBeerAsync(), await api.AddBeerAsync());
        await using var claude = await api.ConnectClaudeAsync();
        var title = NewTitle();

        var id = Read<NewSeries>(await CallAsync(claude, "add_series", Written(title, [second, first]))).SeriesId;
        var added = await FindAsync(claude, id);
        added.TitleFrench.Should().Be(title);
        added.StoryFrench.Should().BeNull();
        added.Beers.Select(beer => beer.Id).Should().Equal(second.Value, first.Value);

        var next = Written(title, [first, third, second]);
        next["seriesId"] = id;
        next["storyFrench"] = "Trois têtes connues.";
        next["storyEnglish"] = "Three familiar faces.";
        await CallAsync(claude, "replace_series", next);

        var rewritten = await FindAsync(claude, id);
        rewritten.StoryEnglish.Should().Be("Three familiar faces.");
        rewritten.Beers.Select(beer => beer.Id).Should().Equal(first.Value, third.Value, second.Value);

        next.Remove("storyFrench");
        next.Remove("storyEnglish");
        await CallAsync(claude, "replace_series", next);
        (await FindAsync(claude, id)).StoryFrench.Should().BeNull();
    }

    [Fact]
    public async Task Shows_a_beer_that_nobody_checked_yet_with_the_others()
    {
        var (known, toCheck) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await api.AddNewBeerToCheckAsync(toCheck);
        await using var claude = await api.ConnectClaudeAsync();

        var id = Read<NewSeries>(await CallAsync(claude, "add_series", Written(NewTitle(), [known, toCheck]))).SeriesId;

        (await FindAsync(claude, id)).Beers.Should().HaveCount(2);
    }

    [Fact]
    public async Task Deletes_a_series_and_leaves_its_beers()
    {
        var (first, second) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await using var claude = await api.ConnectClaudeAsync();
        var id = Read<NewSeries>(await CallAsync(claude, "add_series", Written(NewTitle(), [first, second]))).SeriesId;

        await CallAsync(claude, "delete_series", new() { ["seriesId"] = id });

        (await ListAsync(claude)).Should().NotContain(series => series.Id == id);
        await CallAsync(claude, "read_beer", new() { ["beerId"] = first.Value });
        await RefuseAsync(claude, "delete_series", new() { ["seriesId"] = id }, "No series has this id.");
    }

    [Fact]
    public async Task Says_why_a_series_is_refused()
    {
        var (first, second) = (await api.AddBeerAsync(), await api.AddBeerAsync());
        await using var claude = await api.ConnectClaudeAsync();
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
        ["titleFrench"] = title,
        ["titleEnglish"] = title,
        ["beerIds"] = beers.Select(beer => beer.Value).ToArray(),
    };

    private static T Read<T>(string text) => JsonSerializer.Deserialize<T>(text, ApiJson.Options)!;

    private static async Task<ListedSeries[]> ListAsync(McpClient claude) =>
        Read<ListedSeries[]>(await CallAsync(claude, "list_series"));

    private static async Task<ListedSeries> FindAsync(McpClient claude, Guid id) =>
        (await ListAsync(claude)).Single(series => series.Id == id);
}
