using Decaps.Domain.Beers;
using Decaps.Domain.Collections;

namespace Decaps.Application.Friends;

public sealed record CollectedBeerFacts(BeerTraits Traits, Rating? Rating, int Formats);
