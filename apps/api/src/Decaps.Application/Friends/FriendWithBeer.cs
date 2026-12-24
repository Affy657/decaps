using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record FriendWithBeer(
    Username Username,
    BadgeColor BadgeColor,
    PhotoName? Photo,
    IReadOnlyList<BeerFormat> Formats,
    Rating? Rating);
