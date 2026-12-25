using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;

namespace Decaps.Application.Breweries;

public sealed record DescribedInfo(Brewery? Brewery, Story? Story);
