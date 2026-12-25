using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record BeerAmongFriends(
    Beer Beer,
    IReadOnlyList<FriendWithBeer> Friends,
    BeerTotals Totals,
    bool IsChecked,
    TasteProfile? TasteProfile,
    DescribedInfo? Info);
