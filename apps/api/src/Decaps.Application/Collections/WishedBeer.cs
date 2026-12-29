using Decaps.Domain.Beers;

namespace Decaps.Application.Collections;

public sealed record WishedBeer(Beer Beer, BeerFormat? Format);
