using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public interface ICatalogEditor
{
    Task<IReadOnlyList<CatalogEntry>> DescribeAsync(IReadOnlyList<Beer> beers, CancellationToken cancellationToken);

    Task<CatalogChange> CorrectAsync(Beer beer, CancellationToken cancellationToken);

    Task<CatalogChange> CorrectAsync(BeerCode code, CancellationToken cancellationToken);

    Task<CatalogChange> MergeAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken);

    Task<CatalogChange> DeleteAsync(BeerId beer, CancellationToken cancellationToken);
}
