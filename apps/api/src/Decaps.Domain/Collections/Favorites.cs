using System.Diagnostics.CodeAnalysis;
using Decaps.Domain.Beers;

namespace Decaps.Domain.Collections;

public sealed record Favorites
{
    public const int MaximumCount = 4;

    private readonly List<BeerId> _beers;

    private Favorites(List<BeerId> beers) => _beers = beers;

    public IReadOnlyList<BeerId> Beers => _beers;

    public static bool TryCreate(IEnumerable<BeerId> beers, [NotNullWhen(true)] out Favorites? favorites)
    {
        var chosen = beers.ToList();
        favorites = chosen.Count <= MaximumCount && chosen.Distinct().Count() == chosen.Count ? new Favorites(chosen) : null;
        return favorites is not null;
    }

    public int? PositionOf(BeerId beer) => _beers.IndexOf(beer) is >= 0 and var position ? position : null;
}
