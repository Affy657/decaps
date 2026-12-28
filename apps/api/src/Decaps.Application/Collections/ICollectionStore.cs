using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public interface ICollectionStore
{
    Task<CollectedBeer?> FindAsync(MemberId member, BeerId beer, CancellationToken cancellationToken);

    Task<CollectedBeer?> FindForScanAsync(
        MemberId member,
        BeerId beer,
        ScanId scan,
        CancellationToken cancellationToken);

    Task<bool> IsNeverSeenAsync(BeerId beer, MemberId member, CancellationToken cancellationToken);

    Task<bool> TrySaveAsync(CollectedBeer collected, CancellationToken cancellationToken);

    Task<bool> TrySaveScanAsync(CollectedBeer collected, DateTimeOffset now, CancellationToken cancellationToken);

    Task<TimeSpan> ReadWaitAsync(MemberId member, DateTimeOffset now, CancellationToken cancellationToken);

    Task<OwnedBeers> ReadAsync(MemberId member, CancellationToken cancellationToken);
}
