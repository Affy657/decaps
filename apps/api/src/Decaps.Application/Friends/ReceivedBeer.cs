using Decaps.Application.Beers;
using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record ReceivedBeer(SentBy SentBy, SeenBeer Beer, BeerFormat Format);
