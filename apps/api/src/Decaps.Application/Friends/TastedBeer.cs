using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Friends;

public sealed record TastedBeer(
    Username Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    PhotoName? Photo,
    SeenBeer Beer,
    BeerFormat Format,
    Rating? Rating,
    Rating? OwnRating);
