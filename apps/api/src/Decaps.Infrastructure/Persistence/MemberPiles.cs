using Decaps.Application.Friends;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberPiles
{
    public static async Task<IReadOnlyList<OwnedPile>> ReadPilesAsync(
        this DecapsDbContext context,
        IQueryable<Member> members,
        MemberId reader,
        CancellationToken cancellationToken)
    {
        var owners = await members.AsNoTracking()
            .ToListAsync(cancellationToken);
        var statistics = await context.ReadStatisticsAsync(owners.ConvertAll(owner => owner.Id), cancellationToken);
        var scores = await context.ReadScoresAsync(statistics, cancellationToken);
        return owners.ConvertAll(owner => new OwnedPile(owner.Id, new Pile(
            ShownMember.Of(owner, statistics[owner.Id].Progress.Tier),
            owner.Id == reader,
            statistics[owner.Id].Colors,
            scores[owner.Id])));
    }

    public sealed record OwnedPile(MemberId Owner, Pile Pile);
}
