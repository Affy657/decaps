using Decaps.Application.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Photos;

namespace Decaps.Application.Extras;

public interface IExtraReview
{
    Task<IReadOnlyList<ExtraToCheck>> ReadQueueAsync(int limit, CancellationToken cancellationToken);

    Task<ExtraToCheck?> FindToCheckAsync(ExtraAdditionId addition, CancellationToken cancellationToken);

    Task<PhotoName?> FindPhotoAsync(ExtraAdditionId addition, CancellationToken cancellationToken);

    Task<CatalogChange> ApproveAsync(ExtraAdditionId addition, ExtraFacts facts, CancellationToken cancellationToken);

    Task<CatalogChange> RejectAsync(ExtraAdditionId addition, CancellationToken cancellationToken);

    Task<CatalogChange> PhotographAsync(ExtraId extra, PhotoName photo, CancellationToken cancellationToken);
}
