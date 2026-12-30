using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public interface IWorldLeaderboard
{
    Task<IReadOnlyList<WorldPlace>> ReadAsync(MemberId reader, CancellationToken cancellationToken);
}
