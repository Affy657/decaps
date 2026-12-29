using Decaps.Application.Beers;
using Decaps.Application.Reviews;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCorrectionReview(DecapsDbContext context, TimeProvider time) : ICorrectionReview
{
    public async Task<IReadOnlyList<ClaimToCheck>> ReadClaimsAsync(int limit, CancellationToken cancellationToken) =>
        await (
            from claim in context.CodeClaims
            where claim.Status == ReviewStatus.ToCheck
            join code in context.BeerCodes on claim.Gtin equals code.Gtin
            join disputed in context.Beers on code.BeerId equals (BeerId?)disputed.Id
            join right in context.Beers on claim.BeerId equals (BeerId?)right.Id into rights
            from right in rights.DefaultIfEmpty()
            join member in context.Members on claim.MemberId equals (MemberId?)member.Id into members
            from member in members.DefaultIfEmpty()
            orderby claim.ClaimedAt, claim.Id
            select new ClaimToCheck(claim, disputed, right, member))
            .AsNoTracking()
            .Take(limit)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<ChangeToCheck>> ReadChangesAsync(int limit, CancellationToken cancellationToken) =>
        await (
            from request in context.ChangeRequests
            where request.Status == ReviewStatus.ToCheck
            join beer in context.Beers on request.BeerId equals (BeerId?)beer.Id
            join member in context.Members on request.MemberId equals (MemberId?)member.Id into members
            from member in members.DefaultIfEmpty()
            orderby request.RequestedAt, request.Id
            select new ChangeToCheck(request, beer, member))
            .AsNoTracking()
            .Take(limit)
            .ToListAsync(cancellationToken);

    public Task<CatalogChange> ApproveAsync(CodeClaimId claim, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var approved = await FindAsync(claim, cancellationToken);
                if (approved is not { Status: ReviewStatus.ToCheck })
                {
                    return CatalogChanges.AnswerOf(approved?.Approve(time.GetUtcNow()));
                }

                var code = await context.BeerCodes.SingleOrDefaultAsync(
                    candidate => candidate.Gtin == approved.Gtin,
                    cancellationToken);
                if (code is null)
                {
                    return CatalogChange.NotFound;
                }

                if (approved.BeerId is not { } beer)
                {
                    await FollowCodeAsync(approved.MemberId, code, cancellationToken);
                    return CatalogChanges.AnswerOf(approved.Approve(time.GetUtcNow()));
                }

                if (await context.IsToCheckAsync(beer, cancellationToken))
                {
                    return CatalogChange.BeerToCheck;
                }

                context.Entry(code).Property(stored => stored.BeerId).CurrentValue = beer;
                return CatalogChanges.AnswerOf(approved.Approve(time.GetUtcNow()));
            },
            cancellationToken);

    public Task<CatalogChange> ApproveAsync(
        ChangeRequestId request,
        IReadOnlyCollection<BeerField> accepted,
        CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () =>
            {
                var approved = await FindAsync(request, cancellationToken);
                if (approved is not { Status: ReviewStatus.ToCheck })
                {
                    return CatalogChanges.AnswerOf(approved?.Approve(time.GetUtcNow()));
                }

                if (approved.Corrections.Keep(accepted) is not { } corrections)
                {
                    return CatalogChange.NotFound;
                }

                var beer = await context.Beers.SingleAsync(
                    candidate => candidate.Id == approved.BeerId,
                    cancellationToken);
                context.Entry(beer).CurrentValues.SetValues(corrections.ApplyTo(beer));
                var approvedBefore = await context.ChangeRequests
                    .AsNoTracking()
                    .Where(earlier => earlier.BeerId == approved.BeerId && earlier.Status == ReviewStatus.Approved)
                    .ToListAsync(cancellationToken);
                return CatalogChanges.AnswerOf(approved.Approve(corrections, approvedBefore, time.GetUtcNow()));
            },
            cancellationToken);

    public Task<CatalogChange> RejectAsync(CodeClaimId claim, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () => CatalogChanges.AnswerOf(
                (await FindAsync(claim, cancellationToken))?.Reject(time.GetUtcNow())),
            cancellationToken);

    public Task<CatalogChange> RejectAsync(ChangeRequestId request, CancellationToken cancellationToken) =>
        context.SaveAsync(
            async () => CatalogChanges.AnswerOf(
                (await FindAsync(request, cancellationToken))?.Reject(time.GetUtcNow())),
            cancellationToken);

    private async Task FollowCodeAsync(MemberId? claimant, BeerCode code, CancellationToken cancellationToken)
    {
        if (claimant is { } member && code.BeerId is { } beer)
        {
            var filled = await context.ReadFilledByAsync(code.Gtin, member, cancellationToken);
            await context.MoveCodeAsync(filled, code.Gtin, beer, cancellationToken);
        }
    }

    private Task<CodeClaim?> FindAsync(CodeClaimId claim, CancellationToken cancellationToken) =>
        context.CodeClaims.SingleOrDefaultAsync(candidate => candidate.Id == claim, cancellationToken);

    private Task<ChangeRequest?> FindAsync(ChangeRequestId request, CancellationToken cancellationToken) =>
        context.ChangeRequests.SingleOrDefaultAsync(candidate => candidate.Id == request, cancellationToken);
}
