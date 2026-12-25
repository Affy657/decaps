using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.UnitTests;

public sealed class FirstTimesTests
{
    private static readonly BeerTraits Stout = new(BeerColor.Black, BeerStyle.Stout, "La Factice");

    [Fact]
    public void Counts_each_color_each_style_and_each_brand_once()
    {
        var firstTimes = FirstTimes.Of([Stout, Stout, new(BeerColor.Blonde, BeerStyle.Stout, "Canular")]);

        firstTimes.Colors.Should().Equal(BeerColor.Blonde, BeerColor.Black);
        firstTimes.Styles.Should().Equal(BeerStyle.Stout);
        firstTimes.BrandCount.Should().Be(2);
        firstTimes.Experience.Should().Be(10 + 10 + 10 + 5 + 5);
    }

    [Fact]
    public void Takes_a_brand_written_in_another_case_for_the_same_one()
    {
        FirstTimes.Of([Stout, Stout with { Brand = "LA FACTICE" }]).BrandCount.Should().Be(1);
    }

    [Fact]
    public void Earns_nothing_for_what_the_entry_does_not_tell()
    {
        FirstTimes.Of([new(null, null, null)]).Experience.Should().Be(0);
        FirstTimes.Of([]).Experience.Should().Be(0);
    }

    [Fact]
    public void Keeps_only_what_the_earlier_beers_did_not_have()
    {
        BeerTraits[] earlier = [new(BeerColor.Black, BeerStyle.Ipa, "la factice"), new(null, null, null)];

        Stout.NewAfter(earlier).Should().Be(new BeerTraits(null, BeerStyle.Stout, null));
        Stout.NewAfter([]).Should().Be(Stout);
    }
}
