using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record FriendBeer(
    Username Username,
    BadgeColor BadgeColor,
    Beer Beer,
    BeerFormat Format,
    Rating? Rating,
    DateTimeOffset AddedAt);
