using AwesomeAssertions;
using Decaps.Application.Collections;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.UnitTests;

public sealed class OwnedBeersTests
{
    private static readonly DateTimeOffset Monday = new(2026, 12, 21, 20, 0, 0, TimeSpan.Zero);

    private readonly OwnedBeer _blonde = BeerOf(BeerColor.Blonde, "La Factice", Monday);
    private readonly OwnedBeer _stout = BeerOf(BeerColor.Black, "La Factice", Monday.AddDays(1), BeerStyle.Stout);
    private readonly OwnedBeer _porter = BeerOf(BeerColor.Black, "Canular", Monday.AddDays(2));

    [Fact]
    public void Tells_what_a_beer_brought_for_the_first_time_whatever_came_after()
    {
        var collection = CollectionOf(_porter, _stout, _blonde);

        collection.NewTraitsOf(_blonde).Should().Be(new BeerTraits(BeerColor.Blonde, null, "La Factice"));
        collection.NewTraitsOf(_stout).Should().Be(new BeerTraits(BeerColor.Black, BeerStyle.Stout, null));
        collection.NewTraitsOf(_porter).Should().Be(new BeerTraits(null, null, "Canular"));
    }

    [Fact]
    public void Gives_a_first_time_to_a_single_beer_when_two_arrive_together()
    {
        var twin = _blonde with { Beer = _blonde.Beer with { Id = new BeerId(Guid.CreateVersion7()) } };
        var collection = CollectionOf(_blonde, twin);

        new[] { collection.NewTraitsOf(_blonde).Color, collection.NewTraitsOf(twin).Color }
            .Should().BeEquivalentTo(new BeerColor?[] { BeerColor.Blonde, null });
    }

    [Fact]
    public void Earns_what_each_beer_brought()
    {
        var collection = CollectionOf(_blonde, _stout, _porter);

        collection.Progress.Experience.Should().Be((10 + 10 + 5) + (10 + 10 + 10) + (10 + 5));
        collection.Beers.Sum(owned => 10 + FirstTimes.Of([collection.NewTraitsOf(owned)]).Experience)
            .Should().Be(collection.Progress.Experience);
    }

    private static OwnedBeers CollectionOf(params OwnedBeer[] beers) => new(beers, CatalogHelp.None, IsBlocked: false);

    private static OwnedBeer BeerOf(BeerColor color, string brand, DateTimeOffset addedAt, BeerStyle? style = null) => new(
        new Beer { Id = new BeerId(Guid.CreateVersion7()), Name = brand, Brand = brand, Color = color, Style = style },
        addedAt,
        Rating: null,
        IsLiked: false,
        Taste.Unknown,
        FavoritePosition: null,
        FavoriteFormat: null,
        CanSendPhoto: true,
        AwaitedFields: [],
        [new OwnedFormat(BeerFormat.Can33, VolumeCentiliters: null, addedAt, CorrectableCode: null, SentPhoto: null)],
        KnownFormats: []);
}
