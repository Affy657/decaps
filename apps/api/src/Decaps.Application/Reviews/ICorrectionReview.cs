using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Reviews;

public sealed record ClaimToCheck(CodeClaim Claim, Beer Disputed, Beer? Right, Member? Member);

public sealed record ChangeToCheck(ChangeRequest Request, Beer Beer, Member? Member);

public interface ICorrectionReview
{
    Task<IReadOnlyList<ClaimToCheck>> ReadClaimsAsync(int limit, CancellationToken cancellationToken);

    Task<IReadOnlyList<ChangeToCheck>> ReadChangesAsync(int limit, CancellationToken cancellationToken);

    Task<CatalogChange> ApproveAsync(CodeClaimId claim, CancellationToken cancellationToken);

    Task<CatalogChange> ApproveAsync(
        ChangeRequestId request,
        IReadOnlyCollection<BeerField> accepted,
        CancellationToken cancellationToken);

    Task<CatalogChange> RejectAsync(CodeClaimId claim, CancellationToken cancellationToken);

    Task<CatalogChange> RejectAsync(ChangeRequestId request, CancellationToken cancellationToken);
}
