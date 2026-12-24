using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.UnitTests;

public sealed class FavoritesTests
{
    [Theory]
    [InlineData(0)]
    [InlineData(1)]
    [InlineData(4)]
    public void Keeps_the_order_of_up_to_four_beers(int count)
    {
        var beers = Some(count);

        Favorites.TryCreate(beers, out var favorites).Should().BeTrue();

        favorites!.Beers.Should().Equal(beers);
        beers.Select(favorites.PositionOf).Should().Equal(Enumerable.Range(0, count).Cast<int?>());
        favorites.PositionOf(new BeerId(Guid.CreateVersion7())).Should().BeNull();
    }

    [Fact]
    public void Refuses_a_fifth_beer_or_the_same_beer_twice()
    {
        var twice = Some(1);

        Favorites.TryCreate(Some(5), out _).Should().BeFalse();
        Favorites.TryCreate([.. twice, .. twice], out _).Should().BeFalse();
    }

    private static List<BeerId> Some(int count) =>
        [.. Enumerable.Range(0, count).Select(_ => new BeerId(Guid.CreateVersion7()))];
}
