using Decaps.Api.Beers;
using Decaps.Api.Breweries;
using Decaps.Application.Series;

namespace Decaps.Api.Series;

public sealed record SeriesResponse(
    Guid Id,
    SeriesTitleTexts Title,
    StoryTexts? Story,
    IReadOnlyList<ShownBeerResponse> Beers)
{
    public static SeriesResponse From(ShownSeries shown) => new(
        shown.Series.Id.Value,
        SeriesTitleTexts.From(shown.Series.Title),
        StoryTexts.From(shown.Series.Story),
        [.. shown.Beers.Select(ShownBeerResponse.From)]);
}
