using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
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
            .Select(member => new
            {
                member.Id,
                member.Username,
                member.BadgeColor,
                Photo = member.Photo == null ? (PhotoName?)null : member.Photo.Name,
            })
            .ToListAsync(cancellationToken);
        var statistics = await context.ReadStatisticsAsync(owners.ConvertAll(owner => owner.Id), cancellationToken);
        var scores = await context.ReadScoresAsync(statistics, cancellationToken);
        return owners.ConvertAll(owner => new OwnedPile(owner.Id, new Pile(
            owner.Username,
            owner.BadgeColor,
            statistics[owner.Id].Progress.Tier,
            owner.Photo,
            owner.Id == reader,
            statistics[owner.Id].Colors,
            scores[owner.Id])));
    }

    public sealed record OwnedPile(MemberId Owner, Pile Pile);
}
