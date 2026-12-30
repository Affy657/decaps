using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Application.Collections;

public sealed record WishedBeer(SeenBeer Beer, BeerFormat? Format, bool IsToFind)
{
    public BeerColor? Color => IsToFind ? null : Beer.Color;
}
