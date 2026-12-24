namespace Decaps.Domain.Beers;

public sealed record ScannedBeer(Beer Beer, BeerFormat? Format, decimal? VolumeCentiliters);
