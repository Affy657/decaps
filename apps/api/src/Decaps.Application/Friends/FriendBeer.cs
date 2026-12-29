using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record FriendBeer(
    Username Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    PhotoName? MemberPhoto,
    SeenBeer Beer,
    BeerFormat Format,
    Rating? Rating,
    DateTimeOffset AddedAt,
    bool IsDiscovery,
    Cheers Cheers);
