using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class CollectionStatisticsTests
{
    [Fact]
    public void Counts_the_beers_the_formats_and_the_colors()
    {
        var statistics = new CollectionStatistics(
            [
                new BeerGroup(BeerColor.Brown, BeerStyle.Abbey, Beers: 2, Formats: 2),
                new BeerGroup(BeerColor.Blonde, BeerStyle.Abbey, Beers: 1, Formats: 3),
                new BeerGroup(BeerColor.Blonde, Style: null, Beers: 1, Formats: 1),
            ],
            BrandCount: 2,
            new CatalogHelp(1, 0, 0, 0));

        statistics.BeerCount.Should().Be(4);
        statistics.FormatCount.Should().Be(6);
        statistics.Colors.Should().Equal(new ColorCount(BeerColor.Blonde, 2), new ColorCount(BeerColor.Brown, 2));
        statistics.Progress.Experience.Should().Be(40 + 10 + 20 + 10 + 10 + 20);
    }

    [Fact]
    public void Counts_the_beers_whose_color_is_not_known_yet_after_the_others()
    {
        var statistics = new CollectionStatistics(
            [
                new BeerGroup(Color: null, Style: null, Beers: 2, Formats: 2),
                new BeerGroup(BeerColor.Brown, Style: null, Beers: 1, Formats: 1),
            ],
            BrandCount: 0,
            CatalogHelp.None);

        statistics.Colors.Should().Equal(new ColorCount(BeerColor.Brown, 1), new ColorCount(null, 2));
        statistics.Progress.Experience.Should().Be(30 + 10);
    }

    [Fact]
    public void Starts_at_nothing_without_a_beer()
    {
        var statistics = new CollectionStatistics([], BrandCount: 0, CatalogHelp.None);

        statistics.Colors.Should().BeEmpty();
        statistics.Progress.Experience.Should().Be(0);
    }
}
