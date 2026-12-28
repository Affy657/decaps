using Decaps.Domain.Beers;
using Decaps.Tests;

namespace Decaps.UnitTests;

internal static class BlondeCodes
{
    public static readonly Gtin CanCode = SampleCodes.Of("02000000000015");
    public static readonly Gtin BottleCode = SampleCodes.Of("02000000000022");
    public static readonly Gtin UnsortedCode = SampleCodes.Of("02000000000039");
    public static readonly Gtin PackCode = SampleCodes.Of("02000000000046");
    public static readonly Gtin LonePackCode = SampleCodes.Of("02000000000053");
    public static readonly Gtin UnknownCode = SampleCodes.Of("02000000009902");

    public static InMemoryCatalog Catalog()
    {
        var catalog = new InMemoryCatalog();
        catalog.Add(SampleBeers.Blonde);
        catalog.Add(BeerCode.Of(CanCode, SampleBeers.Blonde.Id, BeerFormat.Can33, 33));
        catalog.Add(BeerCode.Of(BottleCode, SampleBeers.Blonde.Id, BeerFormat.Bottle33, 33));
        catalog.Add(BeerCode.Of(UnsortedCode, SampleBeers.Blonde.Id, format: null, volumeCentiliters: null));
        catalog.Add(BeerCode.OfPack(PackCode, SampleBeers.Blonde.Id));
        catalog.Add(BeerCode.OfPack(LonePackCode, beer: null));
        return catalog;
    }
}
