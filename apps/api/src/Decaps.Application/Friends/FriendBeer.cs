using Decaps.Application.Beers;
using Decaps.Application.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Friends;

public sealed record FriendBeer(
    ShownMember Member,
    SeenBeer Beer,
    BeerFormat Format,
    Rating? Rating,
    DateTimeOffset AddedAt,
    bool IsDiscovery,
    Cheers Cheers);
