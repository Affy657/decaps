using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record TasteProfile(
    int Members,
    decimal? Bitter,
    decimal? Sweet,
    decimal? Sour,
    decimal? Fruity,
    decimal? Roasted)
{
    private const int EnoughMembersToBlendIn = 3;

    public static TasteProfile? Of(IEnumerable<Taste> tastes)
    {
        var described = tastes.Where(taste => taste != Taste.Unknown).ToList();
        return described.Count < EnoughMembersToBlendIn
            ? null
            : new TasteProfile(
                described.Count,
                Average(described, taste => taste.Bitter),
                Average(described, taste => taste.Sweet),
                Average(described, taste => taste.Sour),
                Average(described, taste => taste.Fruity),
                Average(described, taste => taste.Roasted));
    }

    private static decimal? Average(List<Taste> tastes, Func<Taste, Intensity?> flavor) =>
        tastes.Average(taste => (decimal?)flavor(taste)?.Level) is { } average
            ? Math.Round(average, 1, MidpointRounding.AwayFromZero)
            : null;
}
