using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;

namespace Decaps.UnitTests;

public sealed class BeerCorrectionsTests
{
    private static readonly BeerCorrection Amber = Correction(BeerField.Color, "amber");
    private static readonly BeerCorrection Red = Correction(BeerField.Color, "red");
    private static readonly BeerCorrection Strong = Correction(BeerField.AlcoholByVolume, "8.5");
    private static readonly BeerCorrection Renamed = Correction(BeerField.Name, "La Factice Ambrée");

    [Fact]
    public void Changes_every_field_that_was_wrong()
    {
        Corrections(Amber, Strong).ApplyTo(SampleBeers.Blonde)
            .Should().Be(SampleBeers.Blonde with { Color = BeerColor.Amber, AlcoholByVolume = 8.5m });
    }

    [Fact]
    public void Refuses_a_list_that_makes_no_sense()
    {
        BeerCorrections.TryCreate([]).Should().BeNull();
        BeerCorrections.TryCreate([Amber, null]).Should().BeNull();
        BeerCorrections.TryCreate([Amber, Red]).Should().BeNull();
    }

    [Fact]
    public void Joins_the_later_corrections_and_keeps_the_last_word_on_a_field()
    {
        Corrections(Amber, Strong).Join(Corrections(Renamed, Red)).All.Should().Equal(Renamed, Red, Strong);
    }

    [Fact]
    public void Keeps_only_the_accepted_fields()
    {
        Corrections(Amber, Strong, Renamed).Keep([BeerField.AlcoholByVolume, BeerField.Name])!.All
            .Should().Equal(Renamed, Strong);
    }

    [Fact]
    public void Refuses_to_accept_nothing_or_a_field_that_nobody_corrected()
    {
        Corrections(Amber).Keep([]).Should().BeNull();
        Corrections(Amber).Keep([BeerField.Color, BeerField.Name]).Should().BeNull();
    }

    private static BeerCorrection Correction(BeerField field, string value) => BeerCorrection.TryCreate(field, value)!;

    private static BeerCorrections Corrections(params BeerCorrection[] corrections) =>
        BeerCorrections.TryCreate(corrections)!;
}
