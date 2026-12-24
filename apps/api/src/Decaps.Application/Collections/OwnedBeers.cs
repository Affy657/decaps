using Decaps.Domain.Additions;
using Decaps.Domain.Collections;

namespace Decaps.Application.Collections;

public sealed record OwnedBeers(IReadOnlyList<OwnedBeer> Beers, CatalogHelp Help)
{
    public Progress Progress => Progress.From(Beers.Count, Beers.Sum(owned => owned.Formats.Count), Help);
}
