using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public sealed class FindBeerByCode(IBeerCatalog catalog)
{
    public Task<ScannedBeer?> ExecuteAsync(Gtin gtin, CancellationToken cancellationToken) =>
        catalog.FindByCodeAsync(gtin, cancellationToken);
}
