using AwesomeAssertions;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class FindBeerByCodeTests
{
    private static readonly Beer Blonde = new()
    {
        Id = new BeerId(new Guid("019b4f00-0000-7000-8000-000000000001")),
        Name = "La Factice Blonde",
        Brand = "La Factice",
        Variant = "Blonde",
        Style = BeerStyle.Abbey,
        Color = BeerColor.Blonde,
        AlcoholByVolume = 6.6m,
    };

    [Fact]
    public async Task Returns_the_beer_matching_the_code()
    {
        var gtin = KnownGtin();
        var useCase = new FindBeerByCode(CatalogWith(BeerCode.Of(gtin, Blonde.Id, BeerFormat.Bottle33, 33)));

        var beer = await useCase.ExecuteAsync(gtin, TestContext.Current.CancellationToken);

        beer.Should().Be(new ScannedBeer(Blonde, BeerFormat.Bottle33, 33));
    }

    [Fact]
    public async Task Returns_nothing_for_an_unknown_code()
    {
        var useCase = new FindBeerByCode(CatalogWith(BeerCode.Of(SampleCodes.Of("02000000000022"), Blonde.Id, BeerFormat.Bottle33, 33)));

        var beer = await useCase.ExecuteAsync(KnownGtin(), TestContext.Current.CancellationToken);

        beer.Should().BeNull();
    }

    [Fact]
    public async Task Returns_nothing_for_a_pack()
    {
        var useCase = new FindBeerByCode(CatalogWith(BeerCode.OfPack(KnownGtin(), Blonde.Id)));

        var beer = await useCase.ExecuteAsync(KnownGtin(), TestContext.Current.CancellationToken);

        beer.Should().BeNull();
    }

    private static Gtin KnownGtin() => SampleCodes.Of("02000000000015");

    private static InMemoryCatalog CatalogWith(BeerCode code)
    {
        var catalog = new InMemoryCatalog();
        catalog.Add(Blonde);
        catalog.Add(code);
        return catalog;
    }
}
