using Decaps.Domain.Series;

namespace Decaps.Api.Series;

public sealed record SeriesTitleTexts(string French, string English)
{
    public static SeriesTitleTexts From(SeriesTitle title) => new(title.French.Value, title.English.Value);
}
