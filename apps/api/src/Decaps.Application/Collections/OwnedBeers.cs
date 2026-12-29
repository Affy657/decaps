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

    public FirstTimes FirstTimes => FirstTimes.Of([.. Beers.Select(owned => BeerTraits.Of(owned.Beer))]);

    public Progress Progress =>
        Progress.From(Beers.Count, Beers.Sum(owned => owned.Formats.Count), FirstTimes, Help);

    public BeerTraits NewTraitsWith(Beer beer) =>
        BeerTraits.Of(beer).NewAfter([.. Beers.Select(owned => BeerTraits.Of(owned.Beer))]);

    public BeerTraits NewTraitsOf(OwnedBeer owned) =>
        BeerTraits.Of(owned.Beer).NewAfter([.. Beers.Where(other => IsBefore(other, owned)).Select(other => BeerTraits.Of(other.Beer))]);

    private static bool IsBefore(OwnedBeer other, OwnedBeer owned) =>
        (other.AddedAt, other.Beer.Id.Value).CompareTo((owned.AddedAt, owned.Beer.Id.Value)) < 0;
}
