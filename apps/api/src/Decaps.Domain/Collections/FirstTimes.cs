using Decaps.Domain.Beers;

namespace Decaps.Domain.Collections;

public sealed record FirstTimes(IReadOnlyList<BeerColor> Colors, IReadOnlyList<BeerStyle> Styles, int BrandCount)
{
    public const int NewColorExperience = 10;
    public const int NewStyleExperience = 10;
    public const int NewBrandExperience = 5;

    public static FirstTimes None { get; } = new([], [], 0);

    public int Experience =>
        (Colors.Count * NewColorExperience)
        + (Styles.Count * NewStyleExperience)
        + (BrandCount * NewBrandExperience);

    public static FirstTimes Of(IReadOnlyCollection<BeerTraits> beers) => new(
        InOrder(beers.Select(beer => beer.Color)),
        InOrder(beers.Select(beer => beer.Style)),
        beers.Select(beer => beer.Brand).OfType<string>().Distinct(BeerTraits.BrandComparer).Count());

    private static IReadOnlyList<TTrait> InOrder<TTrait>(IEnumerable<TTrait?> traits)
        where TTrait : struct =>
        [.. traits.OfType<TTrait>().Distinct().Order()];
}
