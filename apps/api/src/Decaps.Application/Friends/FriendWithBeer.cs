using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record FriendWithBeer(
    Username Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    PhotoName? Photo,
    IReadOnlyList<BeerFormat> Formats,
    Rating? Rating);
