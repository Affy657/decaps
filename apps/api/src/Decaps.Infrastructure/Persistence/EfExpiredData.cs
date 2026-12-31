using Decaps.Application.Maintenance;
using Decaps.Domain.Additions;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfExpiredData(DecapsDbContext context) : IExpiredData
{
    public Task EraseSessionsAsync(DateTimeOffset until, CancellationToken cancellationToken) =>
        context.Sessions.Where(session => session.ExpiresAt <= until).ExecuteDeleteAsync(cancellationToken);

    public Task EraseSignUpsAsync(DateTimeOffset until, CancellationToken cancellationToken) =>
        context.SignUps.Where(signUp => signUp.ExpiresAt <= until).ExecuteDeleteAsync(cancellationToken);

    public Task EraseGoogleReturnsAsync(DateTimeOffset until, CancellationToken cancellationToken) =>
        context.GoogleReturns.Where(received => received.ExpiresAt <= until).ExecuteDeleteAsync(cancellationToken);

    public Task EraseLoginCodesAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken) =>
        context.LoginCodes.Where(code => code.SentAt <= sentUntil).ExecuteDeleteAsync(cancellationToken);

    public Task EraseSignInAlertsAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken) =>
        context.SignInAlerts.Where(alert => alert.SentAt <= sentUntil).ExecuteDeleteAsync(cancellationToken);

    public Task EraseSentNotificationsAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken) =>
        context.SentNotifications.Where(sent => sent.SentAt <= sentUntil).ExecuteDeleteAsync(cancellationToken);

    public Task EraseReceivedNotificationsAsync(DateTimeOffset receivedUntil, CancellationToken cancellationToken) =>
        context.ReceivedNotifications
            .Where(received => received.ReceivedAt <= receivedUntil)
            .ExecuteDeleteAsync(cancellationToken);

    public Task EraseAssistantAccessesAsync(DateTimeOffset approvedUntil, CancellationToken cancellationToken) =>
        context.AssistantAccesses.Where(access => access.ApprovedAt <= approvedUntil).ExecuteDeleteAsync(cancellationToken);

    public async Task EraseSuspendedMembersAsync(
        DateTimeOffset suspendedUntil,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var suspended = await context.Members
            .Where(member => member.SuspendedAt <= suspendedUntil)
            .Select(member => member.Id)
            .ToListAsync(cancellationToken);
        foreach (var member in suspended)
        {
            await context.RemoveAsync(
                member,
                candidate => candidate.SuspendedAt <= suspendedUntil,
                now,
                cancellationToken);
        }
    }

    public Task EraseExclusionsAsync(DateTimeOffset until, CancellationToken cancellationToken) =>
        context.Exclusions.Where(exclusion => exclusion.EndsAt <= until).ExecuteDeleteAsync(cancellationToken);

    public Task EraseStrikesAsync(DateTimeOffset expiredUntil, CancellationToken cancellationToken) =>
        context.Strikes
            .Where(strike => strike.GivenAt.AddMonths(Strike.MonthsCounted) <= expiredUntil)
            .ExecuteDeleteAsync(cancellationToken);

    public async Task EraseHandledReportsAsync(CancellationToken cancellationToken)
    {
        var reports = await context.Reports
            .Where(report => report.Status != ReviewStatus.ToCheck)
            .Join(
                context.Members,
                report => report.ReportedMemberId,
                member => member.Id,
                (report, member) => new { Report = report, Reported = member })
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        var erased = reports
            .Where(found => !found.Report.IsShownBy(found.Reported))
            .Select(found => found.Report.Id)
            .ToList();
        await context.Reports.Where(report => erased.Contains(report.Id)).ExecuteDeleteAsync(cancellationToken);
    }

    public Task EraseCheersWithoutBeerAsync(CancellationToken cancellationToken) =>
        context.Cheers
            .Where(cheer => !context.CollectedBeers.Any(collected =>
                collected.MemberId == cheer.FriendId && collected.ScanId == cheer.ScanId))
            .ExecuteDeleteAsync(cancellationToken);

    public async Task<IReadOnlyList<PhotoName>> ReadUnusedPhotosAsync(
        DateTimeOffset announcedUntil,
        CancellationToken cancellationToken)
    {
        var photos = await context.Additions
            .Where(addition => addition.Photo != null
                && (addition.BeerId == null
                    || (addition.Status == ReviewStatus.Rejected && !addition.IsPhotoToRetake)))
            .Select(addition => addition.Photo)
            .Concat(context.Additions
                .Where(addition => addition.BackPhoto != null
                    && (addition.BeerId == null || addition.Status != ReviewStatus.ToCheck))
                .Select(addition => addition.BackPhoto))
            .Concat(context.ExtraAdditions
                .Where(addition => addition.ExtraId == null && addition.Photo != null)
                .Select(addition => addition.Photo))
            .Concat(context.ProfilePhotos
                .Where(photo => photo.MemberId == null && (photo.AnnouncedAt == null || photo.AnnouncedAt <= announcedUntil))
                .Where(photo => !context.ReportedPhotos().Any(reported => reported.Content == (string)(object)photo.Name))
                .Select(photo => (PhotoName?)photo.Name))
            .ToListAsync(cancellationToken);
        return [.. photos.OfType<PhotoName>()];
    }

    public async Task ForgetPhotoAsync(PhotoName photo, CancellationToken cancellationToken)
    {
        await context.Additions
            .Where(addition => addition.Photo == photo)
            .ExecuteUpdateAsync(change => change.SetProperty(addition => addition.Photo, (PhotoName?)null), cancellationToken);
        await context.Additions
            .Where(addition => addition.BackPhoto == photo)
            .ExecuteUpdateAsync(change => change.SetProperty(addition => addition.BackPhoto, (PhotoName?)null), cancellationToken);
        await context.ExtraAdditions
            .Where(addition => addition.Photo == photo)
            .ExecuteUpdateAsync(change => change.SetProperty(addition => addition.Photo, (PhotoName?)null), cancellationToken);
        await context.ProfilePhotos.Where(shown => shown.Name == photo).ExecuteDeleteAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<RemovedBeer>> ReadRemovedBeersAsync(
        DateTimeOffset until,
        CancellationToken cancellationToken) =>
        await context.CollectedBeers
            .Where(collected => collected.Formats.Any(format => format.RemovedAt <= until))
            .Select(collected => new RemovedBeer(collected.MemberId, collected.BeerId))
            .ToListAsync(cancellationToken);
}
