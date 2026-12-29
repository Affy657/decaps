using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record ShownBeer(Beer Beer, BeerFormat? Format);
