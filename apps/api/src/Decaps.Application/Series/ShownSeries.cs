using Decaps.Application.Beers;
using Decaps.Domain.Series;

namespace Decaps.Application.Series;

public sealed record ShownSeries(BeerSeries Series, IReadOnlyList<ShownBeer> Beers);
