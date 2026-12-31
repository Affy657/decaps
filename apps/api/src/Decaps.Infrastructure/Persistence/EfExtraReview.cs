using Decaps.Application.Beers;
using Decaps.Application.Extras;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfExtraReview(DecapsDbContext context, TimeProvider time) : IExtraReview
{
    public async Task<IReadOnlyList<ExtraToCheck>> ReadQueueAsync(int limit, CancellationToken cancellationToken) =>
        await FindToCheck(context.ExtraAdditions)
            .Take(limit)
            .ToListAsync(cancellationToken);

    public Task<ExtraToCheck?> FindToCheckAsync(ExtraAdditionId addition, CancellationToken cancellationToken) =>
        FindToCheck(context.ExtraAdditions.Where(candidate => candidate.Id == addition))
            .SingleOrDefaultAsync(cancellationToken);

    public Task<PhotoName?> FindPhotoAsync(ExtraAdditionId addition, CancellationToken cancellationToken) =>
        context.ExtraAdditions
            .Where(candidate => candidate.Id == addition)
            .Select(candidate => candidate.Photo)
            .SingleOrDefaultAsync(cancellationToken);

    public Task<CatalogChange> ApproveAsync(
        ExtraAdditionId addition,
        ExtraFacts facts,
        CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (await FindAsync(addition, cancellationToken) is not var (approved, extra))
                {
                    return CatalogChange.NotFound;
                }

                if (approved.Status == ReviewStatus.ToCheck)
                {
                    context.Entry(extra).CurrentValues.SetValues(facts.Correct(extra));
                }

                return CatalogChanges.AnswerOf(approved.Approve(time.GetUtcNow()));
            },
            cancellationToken);

    public Task<CatalogChange> RejectAsync(ExtraAdditionId addition, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var rejected = await context.ExtraAdditions
                    .SingleOrDefaultAsync(candidate => candidate.Id == addition, cancellationToken);
                var isRejected = rejected?.Reject(time.GetUtcNow());
                if (isRejected == true
                    && await FindAsync(addition, cancellationToken) is var (found, extra))
                {
                    TakeOut(found, extra);
                }

                return CatalogChanges.AnswerOf(isRejected);
            },
            cancellationToken);

    public async Task<CatalogChange> PhotographAsync(
        ExtraId extra,
        PhotoName photo,
        CancellationToken cancellationToken) =>
        await context.Extras
            .Where(known => known.Id == extra)
            .ExecuteUpdateAsync(
                change => change.SetProperty(known => known.Photo, (PhotoName?)photo),
                cancellationToken) > 0
            ? CatalogChange.Done
            : CatalogChange.NotFound;

    private IQueryable<ExtraToCheck> FindToCheck(IQueryable<ExtraAddition> additions) => (
        from addition in additions
        where addition.Status == ReviewStatus.ToCheck
        join extra in context.Extras on addition.ExtraId equals (ExtraId?)extra.Id
        join member in context.Members on addition.MemberId equals (MemberId?)member.Id into members
        from member in members.DefaultIfEmpty()
        orderby addition.AddedAt, addition.Id
        select new ExtraToCheck(addition, extra, member))
        .AsNoTracking();

    private void TakeOut(ExtraAddition rejected, Extra extra)
    {
        if (extra.IsWrittenAhead)
        {
            rejected.LeaveCatalogEntry();
        }
        else
        {
            context.Remove(extra);
        }
    }

    private async Task<(ExtraAddition Addition, Extra Extra)?> FindAsync(
        ExtraAdditionId id,
        CancellationToken cancellationToken)
    {
        var found = await context.ExtraAdditions
            .Where(candidate => candidate.Id == id)
            .Join(
                context.Extras,
                candidate => candidate.ExtraId,
                extra => (ExtraId?)extra.Id,
                (candidate, extra) => new { Addition = candidate, Extra = extra })
            .SingleOrDefaultAsync(cancellationToken);
        return found is null ? null : (found.Addition, found.Extra);
    }
}
