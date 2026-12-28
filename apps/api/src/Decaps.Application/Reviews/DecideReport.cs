using Decaps.Application.Strikes;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Reviews;

public sealed class DecideReport(IReportReview review, GiveStrike giveStrike)
{
    public async Task<bool> ApproveAsync(ReportId report, StrikeReason? strike, CancellationToken cancellationToken)
    {
        var isApproved = await review.ApproveAsync(report, cancellationToken);
        if (isApproved && strike is { } reason)
        {
            await giveStrike.ForReportedAsync(report, reason, cancellationToken);
        }

        return isApproved;
    }

    public async Task<bool> RejectAsync(ReportId report, bool isAbusive, CancellationToken cancellationToken)
    {
        var isRejected = await review.RejectAsync(report, cancellationToken);
        if (isRejected && isAbusive)
        {
            await giveStrike.ForReportersAsync(report, cancellationToken);
        }

        return isRejected;
    }
}
