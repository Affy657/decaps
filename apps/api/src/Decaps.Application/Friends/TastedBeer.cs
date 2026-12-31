using Decaps.Application.Beers;
using Decaps.Application.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Friends;

public sealed record TastedBeer(
    ShownMember Member,
    SeenBeer Beer,
    BeerFormat Format,
    Rating? Rating,
    Rating? OwnRating);
