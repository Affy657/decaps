using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryCheers : ICheerStore
{
    public Dictionary<(Username Friend, BeerId Beer), NewBeer> NewBeers { get; } = [];

    public List<Cheer> Cheers { get; } = [];

    public Task<NewBeer?> FindNewBeerAsync(
        MemberId reader,
        Username owner,
        BeerId beer,
        CancellationToken cancellationToken) =>
        Task.FromResult(NewBeers.GetValueOrDefault((owner, beer)));

    public Task<bool> TryAddAsync(Cheer cheer, CancellationToken cancellationToken)
    {
        var isNew = !Cheers.Exists(known =>
            (known.MemberId, known.FriendId, known.ScanId) == (cheer.MemberId, cheer.FriendId, cheer.ScanId));
        if (isNew)
        {
            Cheers.Add(cheer);
        }

        return Task.FromResult(isNew);
    }

    public Task RemoveAsync(MemberId member, NewBeer newBeer, CancellationToken cancellationToken) =>
        throw new NotSupportedException();
}
