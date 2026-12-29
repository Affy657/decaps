using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;

namespace Decaps.Application.Extras;

public interface IExtraStore
{
    Task<ScannedExtra?> FindByCodeAsync(MemberId member, Gtin code, CancellationToken cancellationToken);

    Task<bool> HasAsync(ExtraId extra, CancellationToken cancellationToken);

    Task<IReadOnlyList<OwnedExtra>> ReadOwnedAsync(MemberId member, CancellationToken cancellationToken);

    Task<bool> SaveAsync(CollectedExtra collected, CancellationToken cancellationToken);

    Task<bool> RemoveAsync(MemberId member, ExtraId extra, CancellationToken cancellationToken);
}
