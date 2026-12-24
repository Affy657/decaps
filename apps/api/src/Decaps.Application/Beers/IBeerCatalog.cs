using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public interface IBeerCatalog
{
    Task<CatalogMatch?> FindByCodeAsync(Gtin gtin, CancellationToken cancellationToken);

    Task<bool> HasAsync(BeerId beer, CancellationToken cancellationToken);

    Task<IReadOnlyList<Beer>> SearchAsync(string words, int limit, CancellationToken cancellationToken);
}
