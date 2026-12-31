using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record MatchedBeer(Beer Beer, bool IsLookAlike, bool IsOfNamedBrand);
