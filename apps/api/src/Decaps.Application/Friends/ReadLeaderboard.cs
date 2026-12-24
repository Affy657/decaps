using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class ReadLeaderboard(IFriendStore friends)
{
    public async Task<IReadOnlyList<Pile>> ExecuteAsync(MemberId member, CancellationToken cancellationToken)
    {
        var piles = await friends.ReadPilesAsync(member, cancellationToken);
        return
        [
            .. piles
                .OrderByDescending(pile => pile.BeerCount)
                .ThenBy(pile => pile.Username.Value, StringComparer.OrdinalIgnoreCase),
        ];
    }
}
