using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record ReceivedBeer(SentBy SentBy, Beer Beer, BeerFormat Format);
