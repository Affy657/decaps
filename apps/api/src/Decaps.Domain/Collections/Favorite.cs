using Decaps.Domain.Beers;

namespace Decaps.Domain.Collections;

public sealed record Favorite(BeerId Beer, BeerFormat? Format);
