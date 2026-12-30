using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Series;

namespace Decaps.UnitTests;

public sealed class BeerSeriesTests
{
    private static readonly DateTimeOffset Written = new(2027, 1, 4, 18, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Rewritten = Written.AddDays(30);

    private static readonly SeriesTitle Title = SeriesTitle.Name("Les rouges qui tachent", "Reds that stain")!;

    [Fact]
    public void Keeps_its_beers_in_the_order_they_were_given()
    {
        var beers = NewBeers(3);

        var series = Compose(beers)!;

        series.Title.French.Value.Should().Be("Les rouges qui tachent");
        series.Title.English.Value.Should().Be("Reds that stain");
        series.Category.Should().Be(SeriesCategory.Style);
        InOrder(series).Should().Equal(beers);
    }

    [Theory]
    [InlineData(1, false)]
    [InlineData(2, true)]
    [InlineData(BeerSeries.MostBeers, true)]
    [InlineData(BeerSeries.MostBeers + 1, false)]
    public void Holds_enough_beers_to_look_for_and_few_enough_to_finish(int count, bool isAccepted) =>
        (Compose(NewBeers(count)) is not null).Should().Be(isAccepted);

    [Fact]
    public void Refuses_the_same_beer_twice()
    {
        var beers = NewBeers(2);

        Compose([.. beers, beers[0]]).Should().BeNull();
    }

    [Theory]
    [InlineData("Les 8.6", "The 8.6", true)]
    [InlineData(" ", "The 8.6", false)]
    [InlineData("Les 8.6", null, false)]
    [InlineData("Les 8.6\n", "The\n8.6", false)]
    [InlineData("Une série avec un titre qui ne finit jamais", "Long", false)]
    public void Has_a_short_title_in_both_languages(string? french, string? english, bool isAccepted) =>
        (SeriesTitle.Name(french, english) is not null).Should().Be(isAccepted);

    [Fact]
    public void Takes_the_beers_of_its_new_version()
    {
        var beers = NewBeers(4);
        var series = Compose(beers[..3])!;
        var story = Story.Tell("Nouvelle", "New");
        var next = BeerSeries.Compose(
            series.Id,
            SeriesCategory.Region,
            SeriesTitle.Name("Autre", "Other")!,
            story,
            [beers[3], beers[2], beers[0]],
            Rewritten)!;

        series.Become(next);

        series.Category.Should().Be(SeriesCategory.Region);
        series.Title.Should().Be(next.Title);
        series.Story.Should().Be(story);
        InOrder(series).Should().Equal(beers[3], beers[2], beers[0]);
    }

    [Fact]
    public void Remembers_when_each_beer_joined_it()
    {
        var beers = NewBeers(3);
        var series = Compose(beers[..2])!;

        series.Become(Compose([beers[2], beers[1], beers[0]], Rewritten)!);

        JoinedAt(series).Should().Equal(Rewritten, Written, Written);
    }

    [Fact]
    public void Counts_a_beer_that_comes_back_as_one_that_joins()
    {
        var beers = NewBeers(3);
        var series = Compose(beers)!;

        series.Become(Compose(beers[..2], Rewritten)!);
        series.Become(Compose(beers, Rewritten.AddDays(1))!);

        JoinedAt(series).Should().Equal(Written, Written, Rewritten.AddDays(1));
    }

    [Fact]
    public void Moves_to_another_category_with_all_the_rest()
    {
        var beers = NewBeers(2);
        var series = Compose(beers)!;

        series.MoveTo(SeriesCategory.Brand);

        series.Category.Should().Be(SeriesCategory.Brand);
        series.Title.Should().Be(Title);
        InOrder(series).Should().Equal(beers);
    }

    [Fact]
    public void Gives_the_place_of_a_duplicate_to_the_beer_that_is_kept()
    {
        var beers = NewBeers(3);
        var kept = new BeerId(Guid.CreateVersion7());
        var series = Compose(beers)!;

        series.Replace(beers[1], kept);

        InOrder(series).Should().Equal(beers[0], kept, beers[2]);
        JoinedAt(series).Should().OnlyContain(joinedAt => joinedAt == Written);
    }

    [Fact]
    public void Drops_a_duplicate_when_it_already_holds_the_beer_that_is_kept()
    {
        var beers = NewBeers(3);
        var series = Compose(beers)!;

        series.Replace(beers[2], beers[0]);

        InOrder(series).Should().Equal(beers[0], beers[1]);
    }

    [Fact]
    public void Keeps_the_older_date_when_it_already_holds_the_beer_that_is_kept()
    {
        var beers = NewBeers(3);
        var series = Compose(beers[..2])!;
        series.Become(Compose(beers, Rewritten)!);

        series.Replace(beers[0], beers[2]);

        JoinedAt(series).Should().Equal(Written, Written);
    }

    private static BeerSeries? Compose(BeerId[] beers) => Compose(beers, Written);

    private static BeerSeries? Compose(BeerId[] beers, DateTimeOffset at) =>
        BeerSeries.Compose(new SeriesId(Guid.CreateVersion7()), SeriesCategory.Style, Title, story: null, beers, at);

    private static BeerId[] NewBeers(int count) =>
        [.. Enumerable.Range(0, count).Select(_ => new BeerId(Guid.CreateVersion7()))];

    private static IEnumerable<BeerId> InOrder(BeerSeries series) =>
        series.Beers.OrderBy(beer => beer.Place).Select(beer => beer.BeerId);

    private static IEnumerable<DateTimeOffset> JoinedAt(BeerSeries series) =>
        series.Beers.OrderBy(beer => beer.Place).Select(beer => beer.JoinedAt);
}
