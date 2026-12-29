using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class AlcoholFreeTests
{
    [Theory]
    [InlineData(0, true)]
    [InlineData(1.2, true)]
    [InlineData(1.3, false)]
    [InlineData(5.5, false)]
    public void Follows_the_strength(decimal strength, bool isAlcoholFree) =>
        BeerWith("Canular Blonde", strength).IsAlcoholFree.Should().Be(isAlcoholFree);

    [Theory]
    [InlineData("Canular Sans Alcool")]
    [InlineData("Canular 0,0")]
    [InlineData("Canular 0.0%")]
    [InlineData("Canular 0,0 % Blonde")]
    [InlineData("Canular 0 %")]
    [InlineData("Canular 0°")]
    [InlineData("Canular Alcohol-Free")]
    [InlineData("Canular alkoholfrei")]
    [InlineData("Canular Alkoholfreies Pils")]
    [InlineData("Canular désalcoolisée")]
    [InlineData("Canular Zéro Alcool")]
    [InlineData("Canular 0,00 %")]
    [InlineData("Canular0.0")]
    public void Reads_the_name_when_the_strength_is_unknown(string name) =>
        BeerWith(name, strength: null).IsAlcoholFree.Should().BeTrue();

    [Theory]
    [InlineData("Canular")]
    [InlineData("Canular 10,0 %")]
    [InlineData("Canular 10 %")]
    [InlineData("Canular 5.0")]
    [InlineData("Canular 0,05")]
    [InlineData("Canular 2000")]
    public void Takes_another_name_for_a_beer_with_alcohol(string name) =>
        BeerWith(name, strength: null).IsAlcoholFree.Should().BeFalse();

    [Fact]
    public void Reads_the_variant_too() =>
        (BeerWith("Canular", strength: null) with { Variant = "Sans alcool" }).IsAlcoholFree.Should().BeTrue();

    [Fact]
    public void Believes_the_strength_more_than_the_name() =>
        BeerWith("Canular 0,0", 5.5m).IsAlcoholFree.Should().BeFalse();

    [Theory]
    [InlineData("Canular Blonde Sans Alcool", "Canular Blonde")]
    [InlineData("Canular 0,0 % Blonde", "Canular Blonde")]
    [InlineData("Canular 0.0 Sans Alcool", "Canular")]
    [InlineData("Canular 10,0 %", "Canular 10,0 %")]
    [InlineData("Sans alcool", "Sans alcool")]
    public void Leaves_out_the_words_that_say_it(string name, string rest) =>
        AlcoholFree.Unsaid(name).Should().Be(rest);

    private static Beer BeerWith(string name, decimal? strength) =>
        new() { Id = new BeerId(Guid.CreateVersion7()), Name = name, AlcoholByVolume = strength };
}
