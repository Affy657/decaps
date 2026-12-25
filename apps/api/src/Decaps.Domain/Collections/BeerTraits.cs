using Decaps.Domain.Beers;

namespace Decaps.Domain.Collections;

public sealed record BeerTraits(BeerColor? Color, BeerStyle? Style, string? Brand)
{
    public static StringComparer BrandComparer => StringComparer.OrdinalIgnoreCase;

    public static BeerTraits Of(Beer beer) => new(beer.Color, beer.Style, beer.Brand);

    public BeerTraits NewAfter(IReadOnlyCollection<BeerTraits> earlier) => new(
        earlier.Any(beer => beer.Color == Color) ? null : Color,
        earlier.Any(beer => beer.Style == Style) ? null : Style,
        earlier.Any(beer => BrandComparer.Equals(beer.Brand, Brand)) ? null : Brand);
}
