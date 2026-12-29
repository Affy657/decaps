using Decaps.Api.Beers;
using Decaps.Api.Breweries;
using Decaps.Application.Series;
using Decaps.Domain.Series;

namespace Decaps.Api.Series;

public sealed record SeriesResponse(
    Guid Id,
    SeriesCategory Category,
    SeriesTitleTexts Title,
    StoryTexts? Story,
    IReadOnlyList<ShownBeerResponse> Beers)
{
    public static SeriesResponse From(ShownSeries shown) => new(
        shown.Series.Id.Value,
        shown.Series.Category,
        SeriesTitleTexts.From(shown.Series.Title),
        StoryTexts.From(shown.Series.Story),
        [.. shown.Beers.Select(ShownBeerResponse.From)]);
}
