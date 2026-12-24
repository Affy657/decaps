using Decaps.Domain.Members;

namespace Decaps.Application.Reviews;

public interface IReports
{
    Task<ReportResult> ReportAsync(
        MemberId reporter,
        Username reported,
        ReportSubject subject,
        CancellationToken cancellationToken);
}
