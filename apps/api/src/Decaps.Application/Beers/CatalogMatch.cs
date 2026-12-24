using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record CatalogMatch(BeerCode Code, Beer? Beer);
