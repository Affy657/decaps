using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface ICheerStore
{
    Task<NewBeer?> FindNewBeerAsync(
        MemberId reader,
        Username owner,
        BeerId beer,
        CancellationToken cancellationToken);

    Task<bool> TryAddAsync(Cheer cheer, CancellationToken cancellationToken);

    Task RemoveAsync(MemberId member, NewBeer newBeer, CancellationToken cancellationToken);
}
