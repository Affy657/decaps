using Decaps.Domain.Collections;

namespace Decaps.Application.Friends;

public sealed record CollectionStatistics(IReadOnlyList<CollectedBeerFacts> Beers)
{
    public int FormatCount => Beers.Sum(beer => beer.Formats);

    public Progress Progress => Progress.From(Beers.Count, FormatCount);

    public IReadOnlyList<ColorCount> Colors { get; } =
        ColorCount.InOrder(Beers.GroupBy(beer => beer.Color).Select(beers => new ColorCount(beers.Key, beers.Count())));

    public decimal? AverageRating
    {
        get
        {
            var average = Beers.Average(beer => beer.Rating?.Stars);
            return average is null ? null : Math.Round(average.Value, 1, MidpointRounding.AwayFromZero);
        }
    }
}
