using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public interface IBeerCatalog
{
    Task<CatalogMatch?> FindByCodeAsync(Gtin gtin, CancellationToken cancellationToken);
}
