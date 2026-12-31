using Decaps.Application.Friends;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberSummaries
{
    public static async Task<IReadOnlyList<MemberSummary>> SummarizeAsync(
        this DecapsDbContext context,
        IQueryable<Member> members,
        MemberId reader,
        CancellationToken cancellationToken)
    {
        var shown = await members
            .Select(member => new
            {
                Member = member,
                IsFollowed = context.Follows.Any(follow =>
                    follow.FollowerId == reader && follow.FollowedId == member.Id),
            })
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        var statistics = await context.ReadStatisticsAsync(shown.ConvertAll(known => known.Member.Id), cancellationToken);
        return shown.ConvertAll(known => new MemberSummary(
            ShownMember.Of(known.Member, statistics[known.Member.Id].Progress.Tier),
            statistics[known.Member.Id].BeerCount,
            known.IsFollowed));
    }
}
