using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface IWorldLeaderboard
{
    Task<WorldRanking> ReadRankingAsync(MemberId reader, CancellationToken cancellationToken);

    Task<IReadOnlyDictionary<MemberId, Pile>> ReadPilesAsync(
        MemberId reader,
        IReadOnlyCollection<MemberId> owners,
        CancellationToken cancellationToken);
}
