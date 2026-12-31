using Decaps.Application.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Friends;

public sealed record FriendWithBeer(
    ShownMember Member,
    IReadOnlyList<BeerFormat> Formats,
    Rating? Rating);
