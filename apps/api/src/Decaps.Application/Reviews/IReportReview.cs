using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Application.Reviews;

public sealed record ReportToCheck(Report Report, Member Reported);

public interface IReportReview
{
    Task<IReadOnlyList<ReportToCheck>> ReadReportsAsync(int limit, CancellationToken cancellationToken);

    Task<bool> ApproveAsync(ReportId report, CancellationToken cancellationToken);

    Task<bool> RejectAsync(ReportId report, CancellationToken cancellationToken);
}
