using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public interface ICodeEditor
{
    Task<CatalogChange> ReplaceAsync(Gtin misread, Gtin right, CancellationToken cancellationToken);

    Task<CatalogChange> MoveAsync(Gtin code, BeerId beer, CancellationToken cancellationToken);

    Task<CatalogChange> MoveToNewBeerAsync(Gtin code, Beer beer, CancellationToken cancellationToken);
}
