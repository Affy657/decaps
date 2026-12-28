using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Api.Collections;

public sealed record FavoriteFormatBody(Guid Beer, BeerFormat Format);

public sealed record FavoritesBody(IReadOnlyList<Guid> Beers, IReadOnlyList<FavoriteFormatBody>? Formats = null)
{
    public IEnumerable<Favorite> ToFavorites() => Beers.Select(beer => new Favorite(new BeerId(beer), FormatOf(beer)));

    private BeerFormat? FormatOf(Guid beer) => Formats?.FirstOrDefault(chosen => chosen.Beer == beer)?.Format;
}
