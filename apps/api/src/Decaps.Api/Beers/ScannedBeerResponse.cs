using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record ScannedBeerResponse(
    Guid Id,
    string Name,
    string Brand,
    string Variant,
    BeerStyle? Style,
    BeerColor Color,
    decimal? AlcoholByVolume,
    BeerContainer Container,
    decimal? VolumeCentiliters,
    string LabelColor,
    string CapColor)
{
    public static ScannedBeerResponse From(ScannedBeer scanned) => new(
        scanned.Beer.Id.Value,
        scanned.Beer.Name,
        scanned.Beer.Brand,
        scanned.Beer.Variant,
        scanned.Beer.Style,
        scanned.Beer.Color,
        scanned.Beer.AlcoholByVolume,
        scanned.Container,
        scanned.VolumeCentiliters,
        scanned.Beer.LabelColor,
        scanned.Beer.CapColor);
}
