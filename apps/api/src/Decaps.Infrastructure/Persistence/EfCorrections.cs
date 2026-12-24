using Decaps.Application.Beers;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCorrections(DecapsDbContext context, TimeProvider time) : ICorrections
{
    public Task<Beer?> FindClaimedBeerAsync(MemberId member, Gtin code, CancellationToken cancellationToken) =>
        context.CodeClaims
            .Where(claim => claim.MemberId == member && claim.Gtin == code && claim.Status == ReviewStatus.ToCheck)
            .Join(context.Beers, claim => claim.BeerId, beer => (BeerId?)beer.Id, (claim, beer) => beer)
            .AsNoTracking()
            .SingleOrDefaultAsync(cancellationToken);

    public Task<CatalogChange> ClaimAsync(
        MemberId member,
        Gtin code,
        RightBeer right,
        CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var disputed = await context.BeerCodes
                    .Where(candidate => candidate.Gtin == code && !candidate.IsPack)
                    .Select(candidate => candidate.BeerId)
                    .SingleOrDefaultAsync(cancellationToken);
                var open = await context.CodeClaims.SingleOrDefaultAsync(
                    claim => claim.MemberId == member && claim.Gtin == code && claim.Status == ReviewStatus.ToCheck,
                    cancellationToken);
                var collected = await context.CollectedBeers
                    .Where(candidate => candidate.MemberId == member
                        && candidate.Formats.Any(format => format.Code == code && format.RemovedAt == null))
                    .ToListAsync(cancellationToken);
                if (disputed is null
                    || (open is null && collected.Count == 0)
                    || !await ExistsAsync(right, cancellationToken))
                {
                    return CatalogChange.NotFound;
                }

                WriteClaim(open, CodeClaim.Open(member, code, right, time.GetUtcNow()), isTakenBack: right == new RightBeer.Known(disputed.Value));
                if (right is RightBeer.Known { Beer: var beer })
                {
                    await MoveAsync(member, collected, code, beer, cancellationToken);
                }

                return CatalogChange.Done;
            },
            cancellationToken);

    public Task<CatalogChange> SuggestAsync(
        MemberId member,
        BeerId beer,
        BeerCorrection correction,
        CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                if (!await context.Beers.AnyAsync(candidate => candidate.Id == beer, cancellationToken))
                {
                    return CatalogChange.NotFound;
                }

                var now = time.GetUtcNow();
                var open = await context.ChangeRequests.SingleOrDefaultAsync(
                    request => request.MemberId == member
                        && request.BeerId == beer
                        && request.Status == ReviewStatus.ToCheck,
                    cancellationToken);
                if (open is not null)
                {
                    context.Remove(open);
                }

                context.Add(ChangeRequest.Open(member, beer, correction, now));

                return CatalogChange.Done;
            },
            cancellationToken);

    private async Task<bool> ExistsAsync(RightBeer right, CancellationToken cancellationToken) =>
        right is not RightBeer.Known { Beer: var beer }
        || await context.Beers.AnyAsync(candidate => candidate.Id == beer, cancellationToken);

    private void WriteClaim(CodeClaim? open, CodeClaim latest, bool isTakenBack)
    {
        if (open is not null)
        {
            context.Remove(open);
        }

        if (!isTakenBack)
        {
            context.Add(latest);
        }
    }

    private async Task MoveAsync(
        MemberId member,
        List<CollectedBeer> collected,
        Gtin code,
        BeerId beer,
        CancellationToken cancellationToken)
    {
        var target = await context.CollectedBeers.SingleOrDefaultAsync(
            candidate => candidate.MemberId == member && candidate.BeerId == beer,
            cancellationToken);
        foreach (var source in collected.Where(candidate => candidate.BeerId != beer))
        {
            var moved = source.TakeOut(code);
            context.MarkChanged(source);
            if (target is null)
            {
                target = moved.MoveTo(beer);
                context.Add(target);
            }
            else
            {
                target.Join(moved);
                context.MarkChanged(target);
            }
        }
    }
}
