using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed class ReadLeaderboard(IFriendLeaderboard friends)
{
    public async Task<IReadOnlyList<Pile>> ExecuteAsync(MemberId member, CancellationToken cancellationToken)
    {
        var pilesByName = await friends.ReadPilesByNameAsync(member, cancellationToken);
        return [.. pilesByName.OrderByDescending(pile => pile.Scores.Beers)];
    }
}
