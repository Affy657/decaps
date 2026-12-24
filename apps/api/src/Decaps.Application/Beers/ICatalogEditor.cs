using Decaps.Domain.Beers;

namespace Decaps.Application.Beers;

public interface ICatalogEditor
{
    Task<bool> CorrectAsync(Beer beer, CancellationToken cancellationToken);

    Task<bool> CorrectAsync(BeerCode code, CancellationToken cancellationToken);

    Task<bool> MergeAsync(BeerId kept, BeerId duplicate, CancellationToken cancellationToken);

    Task<bool> DeleteAsync(BeerId beer, CancellationToken cancellationToken);
}
