using Decaps.Application.Series;
using Decaps.Domain.Beers;
using Decaps.Domain.Series;

namespace Decaps.Api.Assistants;

public sealed record ListedSeries(
    Guid Id,
    SeriesCategory Category,
    string TitleFrench,
    string TitleEnglish,
    IReadOnlyList<ListedBeer> Beers,
    string? StoryFrench = null,
    string? StoryEnglish = null)
{
    public static ListedSeries From(WrittenSeries written)
    {
        var (series, beers) = written.Shown;
        return new(
            series.Id.Value,
            series.Category,
            series.Title.French.Value,
            series.Title.English.Value,
            [.. beers.Select(shown => ListedBeer.From(shown.Beer, written.CheckedBeers.Contains(shown.Beer.Id)))],
            series.Story?.French.Value,
            series.Story?.English.Value);
    }
}

public sealed record ListedBeer(Guid Id, string Name, string? Brand, string? Variant, bool IsChecked)
{
    public static ListedBeer From(Beer beer, bool isChecked) =>
        new(beer.Id.Value, beer.Name, beer.Brand, beer.Variant, isChecked);
}

public sealed record NewSeries(Guid SeriesId);
