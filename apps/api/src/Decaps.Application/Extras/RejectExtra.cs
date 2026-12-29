using Decaps.Application.Beers;
using Decaps.Application.Strikes;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;

namespace Decaps.Application.Extras;

public sealed class RejectExtra(IExtraReview review, GiveStrike giveStrike)
{
    public async Task<CatalogChange> ExecuteAsync(
        ExtraAdditionId addition,
        StrikeReason? strike,
        CancellationToken cancellationToken)
    {
        var change = await review.RejectAsync(addition, cancellationToken);
        if (change == CatalogChange.Done && strike is { } reason)
        {
            await giveStrike.ForExtraAsync(addition, reason, cancellationToken);
        }

        return change;
    }
}
