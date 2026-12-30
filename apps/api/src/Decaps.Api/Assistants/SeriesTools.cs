using System.ComponentModel;
using Decaps.Application.Series;
using Decaps.Domain.Beers;
using Decaps.Domain.Series;
using ModelContextProtocol;
using ModelContextProtocol.Server;

namespace Decaps.Api.Assistants;

[McpServerToolType]
public sealed class SeriesTools(ISeriesStore store, TimeProvider time)
{
    private const string Category = "Where members find it: brand for the beers of one brand or brewery, style for a color, a style or a taste, region for a country or a place, theme for everything else";
    private const string FrenchTitle = "The title in French, 40 characters at most, such as Les 8.6";
    private const string EnglishTitle = "The title in English, 40 characters at most";
    private const string BeerIds = "The ids of the beers, 2 to 24, each once, in the order to show";
    private const string FrenchStory = "Why these beers go together, one or two sentences in French";
    private const string EnglishStory = "The same story in English. Give both or none";

    [McpServerTool(Name = "list_series", Title = "List the series", ReadOnly = true, OpenWorld = false)]
    [Description("Lists every series, with all its beers in order. Members see only the beers with isChecked at true, and only the series with two of them.")]
    public async Task<IReadOnlyList<ListedSeries>> ListAsync(CancellationToken cancellationToken) =>
        [.. (await store.ReadAllAsync(cancellationToken)).Select(ListedSeries.From)];

    [McpServerTool(Name = "add_series", Title = "Add a series", Destructive = false, Idempotent = false, OpenWorld = false)]
    [Description("Adds a series. Members see it as soon as two of its beers are checked, often at once. Find each beer with search_beers first, and look at list_series so as not to write it twice.")]
    public async Task<NewSeries> AddAsync(
        [Description(Category)] SeriesCategory category,
        [Description(FrenchTitle)] string titleFrench,
        [Description(EnglishTitle)] string titleEnglish,
        [Description(BeerIds)] IReadOnlyList<Guid> beerIds,
        CancellationToken cancellationToken,
        [Description(FrenchStory)] string? storyFrench = null,
        [Description(EnglishStory)] string? storyEnglish = null)
    {
        var id = new SeriesId(Guid.CreateVersion7());
        var series = Compose(id, category, new SeriesWords(titleFrench, titleEnglish, storyFrench, storyEnglish), beerIds);
        RequireDone(await store.AddAsync(series, cancellationToken));
        return new NewSeries(id.Value);
    }

    [McpServerTool(Name = "replace_series", Title = "Rewrite a series", Destructive = true, Idempotent = true, OpenWorld = false)]
    [Description("Rewrites a whole series: its category, its titles, its story and all its beers. Nothing undoes it. Read it with list_series first, give again what stays, and wait for the yes of the person.")]
    public async Task<string> ReplaceAsync(
        [Description("The id of the series, from list_series")] Guid seriesId,
        [Description(Category)] SeriesCategory category,
        [Description(FrenchTitle)] string titleFrench,
        [Description(EnglishTitle)] string titleEnglish,
        [Description(BeerIds)] IReadOnlyList<Guid> beerIds,
        CancellationToken cancellationToken,
        [Description(FrenchStory)] string? storyFrench = null,
        [Description(EnglishStory)] string? storyEnglish = null)
    {
        var words = new SeriesWords(titleFrench, titleEnglish, storyFrench, storyEnglish);
        RequireDone(await store.ReplaceAsync(Compose(new SeriesId(seriesId), category, words, beerIds), cancellationToken));
        return "Done.";
    }

    [McpServerTool(Name = "move_series", Title = "Move series to a category", Destructive = false, Idempotent = true, OpenWorld = false)]
    [Description("Moves one or more series to a category, and changes nothing else. Moving them back undoes it, so no yes is needed.")]
    public async Task<string> MoveAsync(
        [Description(Category)] SeriesCategory category,
        [Description("The ids of the series, from list_series")] IReadOnlyList<Guid> seriesIds,
        CancellationToken cancellationToken)
    {
        RequireDone(await store.MoveAsync(seriesIds.Select(id => new SeriesId(id)).ToHashSet(), category, cancellationToken));
        return "Done.";
    }

    [McpServerTool(Name = "delete_series", Title = "Delete a series", Destructive = true, Idempotent = true, OpenWorld = false)]
    [Description("Deletes a series. Nothing undoes it: wait for the yes of the person. The beers and the collections of the members stay as they are.")]
    public async Task<string> DeleteAsync(
        [Description("The id of the series, from list_series")] Guid seriesId,
        CancellationToken cancellationToken)
    {
        RequireDone(await store.DeleteAsync(new SeriesId(seriesId), cancellationToken)
            ? SeriesChange.Done
            : SeriesChange.NotFound);
        return "Done.";
    }

    private BeerSeries Compose(
        SeriesId id,
        SeriesCategory category,
        SeriesWords words,
        IReadOnlyList<Guid> beers)
    {
        var title = SeriesTitle.Name(words.TitleFrench, words.TitleEnglish)
            ?? throw new McpException("Give a title in French and in English, 40 characters at most each.");
        var story = Story.Tell(words.StoryFrench, words.StoryEnglish);
        if (story is null && (words.StoryFrench ?? words.StoryEnglish) is not null)
        {
            throw new McpException("Give the story in French and in English, 600 characters at most each, on one line.");
        }

        return BeerSeries.Compose(id, category, title, story, [.. beers.Select(beer => new BeerId(beer))], time.GetUtcNow())
            ?? throw new McpException("A series has 2 to 24 beers, each of them once.");
    }

    private static void RequireDone(SeriesChange change)
    {
        if (change != SeriesChange.Done)
        {
            throw new McpException(change switch
            {
                SeriesChange.TitleTaken => "Another series already has this title in French.",
                SeriesChange.UnknownBeer => "One of these ids is not a beer of the catalog.",
                _ => "No series has this id.",
            });
        }
    }

    private sealed record SeriesWords(
        string TitleFrench,
        string TitleEnglish,
        string? StoryFrench,
        string? StoryEnglish);
}
