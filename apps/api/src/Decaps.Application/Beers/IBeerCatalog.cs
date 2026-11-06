using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public interface IBeerCatalog
{
    Task<ScannedBeer?> FindByCodeAsync(Gtin gtin, CancellationToken cancellationToken);
}
