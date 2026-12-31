using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfFriendLeaderboard(DecapsDbContext context) : IFriendLeaderboard
{
    public async Task<IReadOnlyList<Pile>> ReadPilesByNameAsync(MemberId member, CancellationToken cancellationToken)
    {
        var owners = context.ShownMembersFor(member)
            .Where(candidate => candidate.Id == member
                || context.Follows.Any(follow => follow.FollowerId == member && follow.FollowedId == candidate.Id))
            .OrderBy(candidate => EF.Property<string>(candidate, MemberConfiguration.UsernameKey));
        var piles = await context.ReadPilesAsync(owners, member, cancellationToken);
        return [.. piles.Select(owned => owned.Pile)];
    }
}
