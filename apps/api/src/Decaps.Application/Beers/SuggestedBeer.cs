using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record SuggestedBeer(Beer Beer, bool IsToFind)
{
    public BeerFacts Facts => BeerFacts.Of(Beer, IsToFind);
}
