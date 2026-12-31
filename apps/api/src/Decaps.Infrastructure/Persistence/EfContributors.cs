using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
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
        var extras = context.ExtraAdditions.Where(addition => addition.MemberId == found.Id);
        return new MemberAdditions(
            found,
            await additions.CountAsync(cancellationToken) + await extras.CountAsync(cancellationToken),
            await additions.CountAsync(
                    addition => addition.Status == ReviewStatus.Rejected && !addition.IsPhotoToRetake,
                    cancellationToken)
                + await extras.CountAsync(addition => addition.Status == ReviewStatus.Rejected, cancellationToken),
            await ReadAsync(
                additions.OrderByDescending(addition => addition.AddedAt).Take(limit),
                cancellationToken),
            await ReadAsync(
                extras.OrderByDescending(addition => addition.AddedAt).Take(limit),
                cancellationToken),
            new Standing(await context.Strikes
                .AsNoTracking()
                .Where(strike => strike.MemberId == found.Id)
                .ToListAsync(cancellationToken)));
    }

    public Task<IReadOnlyList<MemberAddition>> ReadAllAsync(MemberId member, CancellationToken cancellationToken) =>
        ReadAsync(context.Additions.Where(addition => addition.MemberId == member), cancellationToken);

    public async Task<IReadOnlyList<Member>> ReadSuspendedAsync(int limit, CancellationToken cancellationToken) =>
        await context.Members
            .AsNoTracking()
            .Where(member => member.SuspendedAt != null)
            .OrderBy(member => member.SuspendedAt)
            .Take(limit)
            .ToListAsync(cancellationToken);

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

    private async Task<IReadOnlyList<MemberExtra>> ReadAsync(
        IQueryable<ExtraAddition> additions,
        CancellationToken cancellationToken)
    {
        var read = await additions
            .LeftJoin(
                context.Extras,
                addition => addition.ExtraId,
                extra => (ExtraId?)extra.Id,
                (addition, extra) => new { addition, extra })
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        return [.. read.Select(added => new MemberExtra(
            added.addition.Id,
            added.extra?.Name.Value ?? added.addition.Name.Value,
            added.addition.Status,
            added.addition.AddedAt,
            added.addition.Photo is not null))];
    }

    private async Task<IReadOnlyList<MemberAddition>> ReadAsync(
        IQueryable<Addition> additions,
        CancellationToken cancellationToken)
    {
        var read = await additions
            .LeftJoin(
                context.Beers,
                addition => addition.BeerId,
                beer => (BeerId?)beer.Id,
                (addition, beer) => new { addition, beer })
            .OrderByDescending(added => added.addition.AddedAt)
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        return [.. read.Select(added => new MemberAddition(
            added.addition.Id,
            added.beer?.Id,
            added.beer?.Name ?? added.addition.Name?.Value,
            added.addition.Kind,
            added.addition.Status,
            added.addition.AddedAt,
            added.addition.Photo is not null))];
    }
}
