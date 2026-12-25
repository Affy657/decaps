using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record BeerAmongFriends(
    Beer Beer,
    IReadOnlyList<FriendWithBeer> Friends,
    TasteProfile? TasteProfile);
