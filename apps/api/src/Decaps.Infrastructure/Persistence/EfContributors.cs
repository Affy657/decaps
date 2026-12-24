using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfContributors(DecapsDbContext context, TimeProvider time) : IContributors
{
    public async Task<MemberAdditions?> FindAdditionsAsync(
        Username member,
        int limit,
        CancellationToken cancellationToken)
    {
        var found = await context.Members
            .AsNoTracking()
            .SingleOrDefaultAsync(candidate => candidate.Username == member, cancellationToken);
        if (found is null)
        {
            return null;
        }

        var additions = context.Additions.Where(addition => addition.MemberId == found.Id);
        var latest = await additions
            .OrderByDescending(addition => addition.AddedAt)
            .Take(limit)
            .LeftJoin(
                context.Beers,
                addition => addition.BeerId,
                beer => (BeerId?)beer.Id,
                (addition, beer) => new { addition.Name, addition.Status, addition.AddedAt, Beer = beer })
            .OrderByDescending(addition => addition.AddedAt)
            .ToListAsync(cancellationToken);
        return new MemberAdditions(
            found,
            await additions.CountAsync(cancellationToken),
            await additions.CountAsync(addition => addition.Status == AdditionStatus.Rejected, cancellationToken),
            [.. latest.Select(addition => new MemberAddition(
                addition.Beer?.Name ?? addition.Name?.Value,
                addition.Status,
                addition.AddedAt))]);
    }

    public async Task<bool> BlockAsync(Username member, CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        return await context.Members
            .Where(candidate => candidate.Username == member)
            .ExecuteUpdateAsync(
                change => change.SetProperty(
                    candidate => candidate.AdditionsBlockedAt,
                    candidate => candidate.AdditionsBlockedAt ?? now),
                cancellationToken) > 0;
    }

    public async Task<bool> UnblockAsync(Username member, CancellationToken cancellationToken) =>
        await context.Members
            .Where(candidate => candidate.Username == member)
            .ExecuteUpdateAsync(
                change => change.SetProperty(candidate => candidate.AdditionsBlockedAt, (DateTimeOffset?)null),
                cancellationToken) > 0;
}
