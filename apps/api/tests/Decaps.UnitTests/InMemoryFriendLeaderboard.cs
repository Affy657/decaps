using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryFriendLeaderboard : IFriendLeaderboard
{
    public IReadOnlyList<Pile> Piles { get; init; } = [];

    public Task<IReadOnlyList<Pile>> ReadPilesByNameAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(Piles);
}
