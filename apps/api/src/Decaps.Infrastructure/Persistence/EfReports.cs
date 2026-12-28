using Decaps.Application.Reviews;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfReports(DecapsDbContext context, TimeProvider time) : IReports, IReportReview
{
    public async Task<ReportResult> ReportAsync(
        MemberId reporter,
        Username reported,
        ReportSubject subject,
        CancellationToken cancellationToken)
    {
        while (true)
        {
            var member = await context.MembersNamed(reported).AsNoTracking().SingleOrDefaultAsync(cancellationToken);
            if (member is null)
            {
                return ReportResult.UnknownMember;
            }

            if (member.Id == reporter)
            {
                return ReportResult.Yourself;
            }

            await ReplaceAsync(Report.Open(reporter, member, subject, time.GetUtcNow()), cancellationToken);
            if (await context.TrySaveChangesAsync(cancellationToken))
            {
                return ReportResult.Reported;
            }
        }
    }

    public async Task<IReadOnlyList<ReportToCheck>> ReadReportsAsync(int limit, CancellationToken cancellationToken)
    {
        var open = await context.Reports
            .Where(report => report.Status == ReviewStatus.ToCheck)
            .Join(
                context.Members,
                report => report.ReportedMemberId,
                member => member.Id,
                (report, member) => new ReportToCheck(report, member))
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        return
        [
            .. open
                .OrderBy(toCheck => toCheck.Report.ReportedAt)
                .DistinctBy(toCheck => (toCheck.Reported.Id, toCheck.Report.Subject, toCheck.Report.Content))
                .Take(limit),
        ];
    }

    public async Task<PhotoName?> FindPhotoAsync(ReportId report, CancellationToken cancellationToken) =>
        PhotoName.TryCreate(
            await context.ReportedPhotos()
                .Where(reported => reported.Id == report)
                .Select(reported => reported.Content)
                .SingleOrDefaultAsync(cancellationToken),
            out var photo)
            ? photo
            : null;

    public Task<bool> ApproveAsync(ReportId report, CancellationToken cancellationToken) =>
        DecideAsync(
            report,
            (same, reported, now) =>
            {
                if (same.Status == ReviewStatus.ToCheck && same.IsShownBy(reported))
                {
                    reported.TakeBack(same.Subject);
                }

                return same.Approve(now);
            },
            cancellationToken);

    public Task<bool> RejectAsync(ReportId report, CancellationToken cancellationToken) =>
        DecideAsync(report, (same, _, now) => same.Reject(now), cancellationToken);

    private async Task ReplaceAsync(Report? latest, CancellationToken cancellationToken)
    {
        if (latest is null)
        {
            return;
        }

        var open = await context.Reports.SingleOrDefaultAsync(
            report => report.MemberId == latest.MemberId
                && report.ReportedMemberId == latest.ReportedMemberId
                && report.Subject == latest.Subject
                && report.Status == ReviewStatus.ToCheck,
            cancellationToken);
        if (open?.Content == latest.Content)
        {
            return;
        }

        if (open is not null)
        {
            context.Remove(open);
        }

        context.Add(latest);
    }

    private async Task<bool> DecideAsync(
        ReportId id,
        Func<Report, Member, DateTimeOffset, bool> decide,
        CancellationToken cancellationToken)
    {
        var strategy = context.Database.CreateExecutionStrategy();
        while (true)
        {
            var isDecided = await strategy.ExecuteAsync(
                cancelled => TryDecideAsync(id, decide, cancelled),
                cancellationToken);
            if (isDecided is { } answer)
            {
                return answer;
            }
        }
    }

    private async Task<bool?> TryDecideAsync(
        ReportId id,
        Func<Report, Member, DateTimeOffset, bool> decide,
        CancellationToken cancellationToken)
    {
        context.ChangeTracker.Clear();
        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        var decided = await context.Reports.SingleOrDefaultAsync(report => report.Id == id, cancellationToken);
        if (decided is null)
        {
            return false;
        }

        await context.LockAsync(decided.ReportedMemberId, cancellationToken);
        var reported = await context.Members.SingleOrDefaultAsync(
            member => member.Id == decided.ReportedMemberId,
            cancellationToken);
        var now = time.GetUtcNow();
        if (reported is null || !decide(decided, reported, now))
        {
            return false;
        }

        var others = await context.Reports
            .Where(report => report.ReportedMemberId == decided.ReportedMemberId
                && report.Subject == decided.Subject
                && report.Content == decided.Content
                && report.Status == ReviewStatus.ToCheck
                && report.Id != id)
            .ToListAsync(cancellationToken);
        others.ForEach(report => decide(report, reported, now));
        if (!await context.TrySaveChangesAsync(cancellationToken))
        {
            return null;
        }

        await transaction.CommitAsync(cancellationToken);
        return true;
    }
}
