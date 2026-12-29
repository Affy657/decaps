using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record BeerAmongFriends(
    Beer Beer,
    IReadOnlyList<FriendWithBeer> Friends,
    BeerTotals Totals,
    bool IsChecked,
    bool IsHidden,
    TasteProfile? TasteProfile,
    DescribedInfo? Info,
    IReadOnlyList<Username> Cheers,
    bool IsWished)
{
    public SeenBeer SeenBeer => SeenBeer.Of(Beer, IsHidden);

    public DescribedInfo? SeenInfo => IsHidden ? null : Info;
}
