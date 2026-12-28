using Decaps.Application.Beers;
using Decaps.Application.Strikes;
using Decaps.Domain.Additions;
using Decaps.Domain.Members;

namespace Decaps.Application.Additions;

public sealed class RejectAddition(IAdditionReview review, GiveStrike giveStrike)
{
    public async Task<CatalogChange> ExecuteAsync(
        AdditionId addition,
        StrikeReason? strike,
        CancellationToken cancellationToken)
    {
        var change = await review.RejectAsync(addition, cancellationToken);
        if (change == CatalogChange.Done && strike is { } reason)
        {
            await giveStrike.ForAdditionAsync(addition, reason, cancellationToken);
        }

        return change;
    }
}
