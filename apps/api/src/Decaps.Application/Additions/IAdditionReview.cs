using Decaps.Application.Beers;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;

namespace Decaps.Application.Additions;

public interface IAdditionReview
{
    Task<IReadOnlyList<AdditionToCheck>> ReadQueueAsync(int limit, CancellationToken cancellationToken);

    Task<IReadOnlySet<BeerId>> ReadBeersToCheckAsync(CancellationToken cancellationToken);

    Task<PhotoName?> FindPhotoAsync(AdditionId addition, CancellationToken cancellationToken);

    Task<PhotoName?> FindBackPhotoAsync(AdditionId addition, CancellationToken cancellationToken);

    Task<Addition?> FindToCheckAsync(AdditionId addition, CancellationToken cancellationToken);

    Task<CatalogChange> ApproveAsync(AdditionId addition, CancellationToken cancellationToken);

    Task<CatalogChange> ApproveAsync(AdditionId addition, DateTimeOffset at, CancellationToken cancellationToken);

    Task<CatalogChange> RejectAsync(AdditionId addition, CancellationToken cancellationToken);

    Task<CatalogChange> AskForOtherPhotosAsync(BeerId beer, BeerFormat format, CancellationToken cancellationToken);
}
