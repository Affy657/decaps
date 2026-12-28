using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.UnitTests;

public sealed class CollectionStatisticsTests
{
    [Fact]
    public void Counts_the_beers_the_formats_and_the_colors()
    {
        var statistics = new CollectionStatistics(
            [BeerOf(BeerColor.Brown), BeerOf(BeerColor.Blonde, formats: 3), BeerOf(BeerColor.Brown)],
            new CatalogHelp(1, 0, 0, 0));

        statistics.Beers.Should().HaveCount(3);
        statistics.FormatCount.Should().Be(5);
        statistics.Colors.Should().Equal(new ColorCount(BeerColor.Blonde, 1), new ColorCount(BeerColor.Brown, 2));
        statistics.Progress.Experience.Should().Be(30 + 10 + 20 + 20);
    }

    [Fact]
    public void Counts_the_beers_whose_color_is_not_known_yet_after_the_others()
    {
        var statistics = new CollectionStatistics(
            [BeerOf(null), BeerOf(BeerColor.Brown), BeerOf(null)],
            CatalogHelp.None);

        statistics.Colors.Should().Equal(new ColorCount(BeerColor.Brown, 1), new ColorCount(null, 2));
    }

    [Fact]
    public void Averages_only_the_rated_beers()
    {
        var statistics = new CollectionStatistics(
            [BeerOf(BeerColor.Blonde, 4), BeerOf(BeerColor.Blonde, 4.5m), BeerOf(BeerColor.Blonde)],
            CatalogHelp.None);

        statistics.AverageRating.Should().Be(4.3m, "4.25 is rounded up");
    }

    [Fact]
    public void Has_no_average_without_a_rating()
    {
        new CollectionStatistics([BeerOf(BeerColor.Blonde)], CatalogHelp.None).AverageRating.Should().BeNull();
        new CollectionStatistics([], CatalogHelp.None).AverageRating.Should().BeNull();
    }

    private static CollectedBeerFacts BeerOf(BeerColor? color, decimal? stars = null, int formats = 1) =>
        new(new BeerTraits(color, null, null), stars is { } value && Rating.TryCreate(value, out var rating) ? rating : null, formats);
}
