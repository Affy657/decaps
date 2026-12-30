using Decaps.Domain.Beers;

namespace Decaps.Application.Friends;

public sealed record BeerGroup(BeerColor? Color, BeerStyle? Style, int Beers, int Formats);
