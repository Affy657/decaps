using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record ShownBeer(Beer Beer, BeerFormat? Format, bool IsToFind)
{
    public BeerFacts Facts => BeerFacts.Of(Beer, IsToFind);
}
