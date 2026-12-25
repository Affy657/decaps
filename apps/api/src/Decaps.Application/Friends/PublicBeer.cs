using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record PublicBeer(
    Beer Beer,
    IReadOnlyList<BeerFormat> Formats,
    BeerTotals Totals,
    TasteProfile? TasteProfile);
