using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface IFriendLeaderboard
{
    Task<IReadOnlyList<Pile>> ReadPilesByNameAsync(MemberId member, CancellationToken cancellationToken);
}
