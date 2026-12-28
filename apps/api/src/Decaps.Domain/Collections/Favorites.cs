using System.Diagnostics.CodeAnalysis;
using Decaps.Domain.Beers;

namespace Decaps.Domain.Collections;

public sealed record Favorites
{
    public const int MaximumCount = 4;

    private readonly List<Favorite> _favorites;

    private Favorites(List<Favorite> favorites) => _favorites = favorites;

    public IReadOnlyList<BeerId> Beers => _favorites.ConvertAll(favorite => favorite.Beer);

    public static bool TryCreate(IEnumerable<Favorite> beers, [NotNullWhen(true)] out Favorites? favorites)
    {
        var chosen = beers.ToList();
        favorites = chosen.Count <= MaximumCount && chosen.DistinctBy(favorite => favorite.Beer).Count() == chosen.Count ? new Favorites(chosen) : null;
        return favorites is not null;
    }

    public int? PositionOf(BeerId beer) =>
        _favorites.FindIndex(favorite => favorite.Beer == beer) is >= 0 and var position ? position : null;

    public BeerFormat? FormatOf(BeerId beer) => _favorites.Find(favorite => favorite.Beer == beer)?.Format;
}
