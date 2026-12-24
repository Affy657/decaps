using Decaps.Domain.Beers;

namespace Decaps.Api.Beers;

public sealed record BeerBody(
    string Name,
    string Brand,
    string Variant,
    BeerStyle? Style,
    BeerColor Color,
    decimal? AlcoholByVolume)
{
    public Beer? ToBeer(BeerId id) => Beer.Describe(id, Name, Brand, Variant, Style, Color, AlcoholByVolume);
}
