using Decaps.Application.Series;

namespace Decaps.Api.Assistants;

public sealed record ListedSeries(
    Guid Id,
    string TitleFrench,
    string TitleEnglish,
    IReadOnlyList<FoundBeer> Beers,
    string? StoryFrench = null,
    string? StoryEnglish = null)
{
    public static ListedSeries From(ShownSeries shown) => new(
        shown.Series.Id.Value,
        shown.Series.Title.French.Value,
        shown.Series.Title.English.Value,
        [.. shown.Beers.Select(beer => FoundBeer.From(beer.Beer))],
        shown.Series.Story?.French.Value,
        shown.Series.Story?.English.Value);
}

public sealed record NewSeries(Guid SeriesId);
