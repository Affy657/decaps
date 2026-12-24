using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record FriendBeer(
    Username Username,
    BadgeColor BadgeColor,
    PhotoName? MemberPhoto,
    Beer Beer,
    BeerFormat Format,
    Rating? Rating,
    DateTimeOffset AddedAt,
    bool IsDiscovery);
