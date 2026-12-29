using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record FavoriteBeer(SeenBeer Beer, BeerFormat Format);
