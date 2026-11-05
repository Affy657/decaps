using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public interface IBeerCatalog
{
    Task<Beer?> FindByCodeAsync(Gtin gtin, CancellationToken cancellationToken);
}
