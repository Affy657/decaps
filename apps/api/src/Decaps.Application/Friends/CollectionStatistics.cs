using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Friends;

public sealed record CollectionStatistics(IReadOnlyList<BeerGroup> Groups, int BrandCount, CatalogHelp Help)
{
    public int BeerCount => Groups.Sum(group => group.Beers);

    public int FormatCount => Groups.Sum(group => group.Formats);

    public int StyleCount => CountFirstTimes().Styles.Count;

    public Progress Progress => Progress.From(BeerCount, FormatCount, CountFirstTimes(), Help);

    public IReadOnlyList<ColorCount> Colors { get; } =
        ColorCount.InOrder(Groups
            .GroupBy(group => group.Color)
            .Select(groups => new ColorCount(groups.Key, groups.Sum(group => group.Beers))));

    private FirstTimes CountFirstTimes() => new(
        [.. Groups.Select(group => group.Color).OfType<BeerColor>().Distinct()],
        [.. Groups.Select(group => group.Style).OfType<BeerStyle>().Distinct()],
        BrandCount);
}
