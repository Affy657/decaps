using Decaps.Domain.Members;

namespace Decaps.Application.Collections;

public sealed class ReadOwnedBeers(ICollectionStore collections)
{
    public Task<OwnedBeers> ExecuteAsync(MemberId member, CancellationToken cancellationToken) =>
        collections.ReadAsync(member, cancellationToken);
}
