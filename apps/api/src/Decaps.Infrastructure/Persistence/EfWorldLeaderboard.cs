using Decaps.Application.Friends;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfWorldLeaderboard(DecapsDbContext context) : IWorldLeaderboard
{
    public async Task<WorldRanking> ReadRankingAsync(MemberId reader, CancellationToken cancellationToken)
    {
        var members = await context.ShownMembersFor(reader)
            .Where(member => member.IsInWorldLeaderboard)
            .OrderBy(member => EF.Property<string>(member, MemberConfiguration.UsernameKey))
            .Select(member => member.Id)
            .ToListAsync(cancellationToken);
        var statistics = await context.ReadStatisticsAsync(members, cancellationToken);
        var scores = await context.ReadScoresAsync(statistics, cancellationToken);
        return new WorldRanking(members.ConvertAll(member => new ScoredMember(member, scores[member])));
    }

    public async Task<IReadOnlyDictionary<MemberId, Pile>> ReadPilesAsync(
        MemberId reader,
        IReadOnlyCollection<MemberId> owners,
        CancellationToken cancellationToken) =>
        (await context.ReadPilesAsync(
            context.ShownMembersFor(reader).Where(member => owners.Contains(member.Id)),
            reader,
            cancellationToken))
        .ToDictionary(owned => owned.Owner, owned => owned.Pile);
}
