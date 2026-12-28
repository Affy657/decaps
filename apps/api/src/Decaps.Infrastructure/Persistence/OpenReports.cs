using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Infrastructure.Persistence;

internal static class OpenReports
{
    public static IQueryable<Report> ReportedPhotos(this DecapsDbContext context) =>
        context.Reports.Where(report => report.Status == ReviewStatus.ToCheck && report.Subject == ReportSubject.Photo);
}
