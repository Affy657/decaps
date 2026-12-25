using Decaps.Domain.Beers;

namespace Decaps.Api.Collections;

public sealed record TasteBody(
    int? Bitter = null,
    int? Sweet = null,
    int? Sour = null,
    int? Fruity = null,
    int? Roasted = null)
{
    public bool TryRead(out Taste taste)
    {
        taste = new Taste
        {
            Bitter = IntensityOf(Bitter),
            Sweet = IntensityOf(Sweet),
            Sour = IntensityOf(Sour),
            Fruity = IntensityOf(Fruity),
            Roasted = IntensityOf(Roasted),
        };
        return Array.TrueForAll([Bitter, Sweet, Sour, Fruity, Roasted], IsKnown);
    }

    private static Intensity? IntensityOf(int? level) =>
        level is { } noted && Intensity.TryCreate(noted, out var intensity) ? intensity : null;

    private static bool IsKnown(int? level) => level is null || IntensityOf(level) is not null;
}
