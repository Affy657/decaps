using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Application.Beers;

public interface ICatalogEditor
{
    Task<IReadOnlyList<CatalogEntry>> DescribeAsync(IReadOnlyList<Beer> beers, CancellationToken cancellationToken);

    Task<CatalogBeer?> ReadAsync(BeerId beer, CancellationToken cancellationToken);

    Task<CatalogChange> AddAsync(Beer beer, BeerCode? code, CancellationToken cancellationToken);

    Task<CatalogChange> CorrectAsync(Beer beer, CancellationToken cancellationToken);

    Task<CatalogChange> CorrectAsync(BeerCode code, CancellationToken cancellationToken);

    Task<CatalogChange> DetachAsync(Gtin code, CancellationToken cancellationToken);

    Task<CatalogChange> PhotographAsync(
        BeerId beer,
        BeerFormat format,
        PhotoName photo,
        CancellationToken cancellationToken);

    Task<CatalogChange> MergeAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken);

    Task<CatalogChange> DeleteAsync(BeerId beer, CancellationToken cancellationToken);
}
