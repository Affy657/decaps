using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record CollectedBeerFacts(BeerColor? Color, Rating? Rating, int Formats);
