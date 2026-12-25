using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Collections;

public sealed record OwnedBeers(IReadOnlyList<OwnedBeer> Beers, CatalogHelp Help, bool IsBlocked)
{
    public IEnumerable<BeerId> Favorites => Beers
        .Where(owned => owned.FavoritePosition is not null)
        .OrderBy(owned => owned.FavoritePosition)
        .Select(owned => owned.Beer.Id);

    public Progress Progress => Progress.From(Beers.Count, Beers.Sum(owned => owned.Formats.Count), Help);
}
