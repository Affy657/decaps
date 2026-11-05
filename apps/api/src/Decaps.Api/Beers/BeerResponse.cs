using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record BeerResponse(
    string Id,
    string Name,
    string Brand,
    string Variant,
    string Style,
    BeerColor Color,
    decimal? AlcoholByVolume,
    BeerContainer DefaultContainer,
    string LabelColor,
    string CapColor)
{
    public static BeerResponse From(Beer beer) => new(
        beer.Id,
        beer.Name,
        beer.Brand,
        beer.Variant,
        beer.Style,
        beer.Color,
        beer.AlcoholByVolume,
        beer.DefaultContainer,
        beer.LabelColor,
        beer.CapColor);
}
