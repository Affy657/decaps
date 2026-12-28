using Decaps.Domain.Beers;

namespace Decaps.Domain.Reviews;

public sealed class BeerCorrections
{
    private BeerCorrections(IEnumerable<BeerCorrection> corrections) =>
        All = [.. corrections.OrderBy(correction => correction.Field)];

    public IReadOnlyList<BeerCorrection> All { get; }

    public static BeerCorrections? TryCreate(IReadOnlyCollection<BeerCorrection?> corrections)
    {
        var known = corrections.OfType<BeerCorrection>().DistinctBy(correction => correction.Field).ToList();
        return known.Count > 0 && known.Count == corrections.Count ? new BeerCorrections(known) : null;
    }

    public BeerCorrections Join(BeerCorrections latest) =>
        new(latest.All.UnionBy(All, correction => correction.Field));

    public BeerCorrections? Keep(IReadOnlyCollection<BeerField> accepted)
    {
        var kept = All.Where(correction => accepted.Contains(correction.Field)).ToList();
        return kept.Count > 0 && kept.Count == accepted.Distinct().Count() ? new BeerCorrections(kept) : null;
    }

    public Beer ApplyTo(Beer beer) => All.Aggregate(beer, (corrected, correction) => correction.ApplyTo(corrected));

    internal static BeerCorrections Known(IEnumerable<BeerCorrection> corrections) => new(corrections);
}
