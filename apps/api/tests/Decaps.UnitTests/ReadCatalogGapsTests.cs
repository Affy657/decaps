using AwesomeAssertions;
using Decaps.Application;
using Decaps.Application.CatalogGaps;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Photos;

namespace Decaps.UnitTests;

public sealed class ReadCatalogGapsTests : ICatalogGaps
{
    private static readonly Story Story = Story.Tell("Née d'une blague.", "Born as a joke.")!;

    private static readonly DateTimeOffset Yesterday = new(2026, 12, 28, 12, 0, 0, TimeSpan.Zero);

    private readonly List<BeerToComplete> _beers = [];
    private readonly List<BreweryToComplete> _breweries = [];

    [Fact]
    public async Task Leaves_out_a_beer_and_a_brewery_that_miss_nothing()
    {
        _beers.Add(Complete("Canular Cerise"));
        _breweries.Add(new BreweryToComplete(Brew("Brasserie du Canular", "Lille", 1987, Story, Coordinates.Of(50.63m, 3.06m)), BeerCount: 3, HasAddedBeer: false));

        var gaps = await ReadAsync();

        gaps.Beers.Should().BeEmpty();
        gaps.BeerCount.Should().Be(0);
        gaps.Breweries.Should().BeEmpty();
        gaps.BreweryCount.Should().Be(0);
    }

    [Fact]
    public async Task Names_each_fact_that_a_beer_misses()
    {
        var beer = Complete("Canular Cerise");
        _beers.Add(beer with
        {
            Beer = new Beer { Id = beer.Beer.Id, Name = beer.Beer.Name },
            HasUnknownFormat = true,
            HasBrewery = false,
            HasStory = false,
        });

        var gaps = await ReadAsync();

        gaps.Beers.Should().ContainSingle().Which.FindGaps().Should().Equal(Enum.GetValues<BeerGap>());
    }

    [Fact]
    public async Task Counts_a_beer_without_alcohol_as_known()
    {
        var beer = Complete("Postiche Zéro");
        _beers.Add(beer with { Beer = beer.Beer with { AlcoholByVolume = 0 } });

        (await ReadAsync()).Beers.Should().BeEmpty();
    }

    [Fact]
    public async Task Names_each_fact_that_a_brewery_misses()
    {
        _breweries.Add(new BreweryToComplete(Brew("Brasserie Postiche"), BeerCount: 1, HasAddedBeer: false));

        var brewery = (await ReadAsync()).Breweries.Should().ContainSingle().Which;

        brewery.FindGaps().Should().Equal(Enum.GetValues<BreweryGap>());
        brewery.IsBlank.Should().BeTrue();
    }

    [Fact]
    public async Task Tells_a_brewery_that_only_misses_its_place()
    {
        _breweries.Add(new BreweryToComplete(Brew("Brasserie Postiche", "Lille", 1987, Story), BeerCount: 1, HasAddedBeer: false));

        var brewery = (await ReadAsync()).Breweries.Should().ContainSingle().Which;

        brewery.FindGaps().Should().Equal(BreweryGap.Coordinates);
        brewery.IsBlank.Should().BeFalse();
    }

    [Fact]
    public void Does_not_call_blank_a_brewery_whose_place_is_known() =>
        new BreweryToComplete(Brew("Brasserie Postiche", coordinates: Coordinates.Of(50.63m, 3.06m)), BeerCount: 1, HasAddedBeer: false)
            .IsBlank.Should().BeFalse();

    [Fact]
    public async Task Calls_a_beer_blank_when_nothing_is_known_beyond_its_label()
    {
        var beer = Complete("Canular Cerise");
        var blank = beer with
        {
            Beer = beer.Beer with { Style = null, AlcoholByVolume = null },
            HasBrewery = false,
            HasStory = false,
        };
        _beers.AddRange([blank, blank with { HasBrewery = true }]);

        (await ReadAsync()).Beers.Select(found => found.IsBlank).Should().Equal(true, false);
    }

    [Fact]
    public async Task Puts_the_blank_ones_first_then_those_that_most_members_see()
    {
        var known = Complete("Toc Pils") with { HasStory = false };
        var blank = known with
        {
            Beer = known.Beer with { Name = "Pipeau", Style = null, AlcoholByVolume = null },
            HasBrewery = false,
        };
        _beers.AddRange(
        [
            known with { MemberCount = 2 },
            known with { Beer = known.Beer with { Name = "Sornette" }, MemberCount = 9 },
            known with { Beer = known.Beer with { Name = "Bobards" }, MemberCount = 2 },
            blank,
        ]);
        _breweries.AddRange(
        [
            new BreweryToComplete(Brew("Brasserie A", "Lille"), BeerCount: 1, HasAddedBeer: false),
            new BreweryToComplete(Brew("Brasserie B", "Lille"), BeerCount: 5, HasAddedBeer: false),
            new BreweryToComplete(Brew("Brasserie C"), BeerCount: 0, HasAddedBeer: false),
        ]);

        var gaps = await ReadAsync();

        gaps.Beers.Select(found => found.Beer.Name).Should().Equal("Pipeau", "Sornette", "Bobards", "Toc Pils");
        gaps.Breweries.Select(found => found.Brewery.Name).Should().Equal("Brasserie C", "Brasserie B", "Brasserie A");
    }

    [Fact]
    public async Task Puts_the_latest_beer_of_a_member_before_those_of_the_catalog()
    {
        var known = Complete("Toc Pils") with { HasStory = false, MemberCount = 9 };
        var blank = known with
        {
            Beer = known.Beer with { Name = "Pipeau", Style = null, AlcoholByVolume = null },
            HasBrewery = false,
        };
        _beers.AddRange(
        [
            known,
            known with { Beer = known.Beer with { Name = "Sornette" }, MemberCount = 1, AddedAt = Yesterday },
            blank,
            blank with { Beer = blank.Beer with { Name = "Bobards" }, MemberCount = 1, AddedAt = Yesterday },
            blank with { Beer = blank.Beer with { Name = "Fariboles" }, MemberCount = 1, AddedAt = Yesterday.AddHours(1) },
        ]);

        (await ReadAsync()).Beers.Select(found => found.Beer.Name)
            .Should().Equal("Fariboles", "Bobards", "Pipeau", "Sornette", "Toc Pils");
    }

    [Fact]
    public async Task Keeps_only_what_members_brought_when_asked()
    {
        var known = Complete("Toc Pils") with { HasStory = false };
        _beers.AddRange(
        [
            known,
            Complete("Canular Cerise") with { AddedAt = Yesterday },
            known with { Beer = known.Beer with { Name = "Sornette" }, AddedAt = Yesterday },
        ]);
        _breweries.AddRange(
        [
            new BreweryToComplete(Brew("Brasserie A"), BeerCount: 5, HasAddedBeer: false),
            new BreweryToComplete(Brew("Brasserie B"), BeerCount: 1, HasAddedBeer: true),
        ]);

        var gaps = await new ReadCatalogGaps(this).FindAddedAsync(
            ListPage.First,
            TestContext.Current.CancellationToken);

        gaps.Beers.Select(found => found.Beer.Name).Should().Equal("Sornette");
        gaps.Breweries.Select(found => found.Brewery.Name).Should().Equal("Brasserie B");
        (gaps.BeerCount, gaps.BreweryCount).Should().Be((1, 1));
    }

    [Fact]
    public async Task Sets_apart_the_beers_that_wait_for_their_first_scan()
    {
        var known = Complete("Toc Pils") with { HasStory = false };
        _beers.AddRange(
        [
            known with { Beer = known.Beer with { Name = "Sornette" }, IsToFind = true },
            known,
            known with { Beer = known.Beer with { Name = "Bobards" }, IsToFind = true },
        ]);

        var gaps = await ReadAsync();

        gaps.Beers.Select(found => found.Beer.Name).Should().Equal("Toc Pils");
        gaps.ToFind.Select(found => found.Beer.Name).Should().Equal("Bobards", "Sornette");
        (gaps.BeerCount, gaps.ToFindCount).Should().Be((1, 2));
    }

    [Fact]
    public async Task Still_offers_the_beers_to_find_to_whoever_fills_the_blanks()
    {
        _beers.Add(Complete("Toc Pils") with { HasStory = false, IsToFind = true });

        var gaps = await new ReadCatalogGaps(this).FindFillableAsync(
            ListPage.First,
            TestContext.Current.CancellationToken);

        gaps.Beers.Should().ContainSingle();
    }

    [Fact]
    public async Task Counts_everything_but_lists_a_hundred_at_most()
    {
        FillTwoPages();
        _beers.AddRange(Enumerable.Repeat(Complete("Sornette") with { HasStory = false, IsToFind = true }, 110));

        var gaps = await ReadAsync();

        gaps.Beers.Should().HaveCount(100);
        gaps.BeerCount.Should().Be(120);
        gaps.Breweries.Should().HaveCount(100);
        gaps.BreweryCount.Should().Be(101);
        gaps.ToFind.Should().HaveCount(100);
        gaps.ToFindCount.Should().Be(110);
    }

    [Theory]
    [InlineData(0, 100, 100)]
    [InlineData(1, 100, 100)]
    [InlineData(2, 20, 1)]
    [InlineData(3, 0, 0)]
    [InlineData(int.MaxValue, 0, 0)]
    public async Task Gives_what_can_be_filled_page_by_page(int page, int beers, int breweries)
    {
        FillTwoPages();

        var gaps = await new ReadCatalogGaps(this).FindFillableAsync(
            ListPage.Of(page),
            TestContext.Current.CancellationToken);

        gaps.Beers.Should().HaveCount(beers);
        gaps.Breweries.Should().HaveCount(breweries);
        (gaps.BeerCount, gaps.BreweryCount).Should().Be((120, 101));
    }

    public Task<IReadOnlyList<BeerToComplete>> ReadBeersAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<BeerToComplete>>(_beers);

    public Task<IReadOnlyList<BreweryToComplete>> ReadBreweriesAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<BreweryToComplete>>(_breweries);

    private void FillTwoPages()
    {
        _beers.AddRange(Enumerable.Repeat(Complete("Toc Pils") with { HasStory = false }, 120));
        _breweries.AddRange(Enumerable.Repeat(new BreweryToComplete(Brew("Brasserie A"), BeerCount: 1, HasAddedBeer: false), 101));
    }

    private Task<FoundGaps> ReadAsync() =>
        new ReadCatalogGaps(this).ExecuteAsync(TestContext.Current.CancellationToken);

    private static BeerToComplete Complete(string name)
    {
        var beer = new Beer
        {
            Id = new BeerId(Guid.CreateVersion7()),
            Name = name,
            Brand = "Postiche",
            Variant = "Lune",
            Style = BeerStyle.Ipa,
            Color = BeerColor.Amber,
            AlcoholByVolume = 5.5m,
        };
        beer.Show(BeerFormat.Can50, PhotoName.Generate());
        return new BeerToComplete(
            beer,
            MemberCount: 0,
            AddedAt: null,
            IsToCheck: false,
            IsToFind: false,
            HasUnknownFormat: false,
            HasBrewery: true,
            HasStory: true);
    }

    private static Brewery Brew(
        string name,
        string? city = null,
        int? foundedIn = null,
        Story? story = null,
        Coordinates? coordinates = null) =>
        Brewery.Describe(new BreweryId(Guid.CreateVersion7()), name, Country.Fr, city, foundedIn, story, coordinates)!;
}
