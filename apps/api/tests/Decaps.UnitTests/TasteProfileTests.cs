using AwesomeAssertions;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class TasteProfileTests
{
    [Fact]
    public void Does_not_exist_while_nobody_described_the_beer()
    {
        TasteProfile.Of([]).Should().BeNull();
        TasteProfile.Of([Taste.Unknown]).Should().BeNull();
    }

    [Fact]
    public void Stays_hidden_until_three_members_noted_the_taste_so_that_none_is_recognized()
    {
        var taste = new Taste { Bitter = IntensityOf(5) };

        TasteProfile.Of([taste, taste, Taste.Unknown]).Should().BeNull();
        TasteProfile.Of([taste, taste, taste]).Should().NotBeNull();
    }

    [Fact]
    public void Averages_each_flavor_over_the_members_who_noted_it()
    {
        var profile = TasteProfile.Of(
        [
            new Taste { Bitter = IntensityOf(5), Sweet = IntensityOf(1) },
            new Taste { Bitter = IntensityOf(4), Roasted = IntensityOf(2) },
            new Taste { Bitter = IntensityOf(4) },
            Taste.Unknown,
        ]);

        profile.Should().Be(new TasteProfile(Members: 3, Bitter: 4.3m, Sweet: 1, Sour: null, Fruity: null, Roasted: 2));
    }

    [Fact]
    public void Rounds_half_a_tenth_up()
    {
        var profile = TasteProfile.Of(
        [
            new Taste { Sour = IntensityOf(4) },
            .. Enumerable.Repeat(new Taste { Sour = IntensityOf(3) }, 3),
        ]);

        profile!.Sour.Should().Be(3.3m);
    }

    private static Intensity IntensityOf(int level)
    {
        Intensity.TryCreate(level, out var intensity);
        return intensity;
    }
}
