namespace Decaps.Domain.Beers;

public sealed record ScannedBeer(Beer Beer, BeerContainer Container, decimal? VolumeCentiliters)
{
    public static ScannedBeer From(Beer beer, BeerCode code) =>
        new(beer, code.Container ?? beer.DefaultContainer, code.VolumeCentiliters);
}
