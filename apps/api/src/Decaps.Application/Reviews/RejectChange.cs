using Decaps.Application.Beers;
using Decaps.Application.Strikes;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Reviews;

public sealed class RejectChange(ICorrectionReview review, GiveStrike giveStrike)
{
    public async Task<CatalogChange> ExecuteAsync(
        ChangeRequestId request,
        StrikeReason? strike,
        CancellationToken cancellationToken)
    {
        var change = await review.RejectAsync(request, cancellationToken);
        if (change == CatalogChange.Done && strike is { } reason)
        {
            await giveStrike.ForChangeAsync(request, reason, cancellationToken);
        }

        return change;
    }
}
