using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Application.Breweries;

public sealed record BreweryPage(Brewery Brewery, IReadOnlyList<BeerId> Beers);
