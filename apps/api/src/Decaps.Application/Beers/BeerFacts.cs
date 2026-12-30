using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record BeerFacts(BeerStyle? Style, BeerColor? Color, decimal? AlcoholByVolume)
{
    private static readonly BeerFacts Unknown = new(Style: null, Color: null, AlcoholByVolume: null);

    public static BeerFacts Of(Beer beer, bool isToFind) =>
        isToFind ? Unknown : new BeerFacts(beer.Style, beer.Color, beer.AlcoholByVolume);
}
