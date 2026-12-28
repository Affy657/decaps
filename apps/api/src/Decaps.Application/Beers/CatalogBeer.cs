using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed record CatalogBeer(CatalogEntry Entry, IReadOnlyList<BeerCode> Codes, BeerInfo? Info);
