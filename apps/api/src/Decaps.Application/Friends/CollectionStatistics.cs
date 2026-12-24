using Decaps.Domain.Collections;

namespace Decaps.Application.Friends;

public sealed record CollectionStatistics(IReadOnlyList<CollectedBeerFacts> Beers)
{
    public int FormatCount => Beers.Sum(beer => beer.Formats);

    public Progress Progress => Progress.From(Beers.Count, FormatCount);

    public IReadOnlyList<ColorCount> Colors { get; } =
        [.. Beers.CountBy(beer => beer.Color).OrderBy(color => color.Key).Select(color => new ColorCount(color.Key, color.Value))];

    public decimal? AverageRating
    {
        get
        {
            var average = Beers.Average(beer => beer.Rating?.Stars);
            return average is null ? null : Math.Round(average.Value, 1, MidpointRounding.AwayFromZero);
        }
    }
}
