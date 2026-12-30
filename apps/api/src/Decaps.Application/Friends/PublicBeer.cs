using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record PublicBeer(
    Beer Beer,
    bool IsToFind,
    IReadOnlyList<BeerFormat> Formats,
    BeerTotals Totals,
    TasteProfile? TasteProfile)
{
    public BeerFacts Facts => BeerFacts.Of(Beer, IsToFind);
}
