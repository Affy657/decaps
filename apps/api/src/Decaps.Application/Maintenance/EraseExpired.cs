using Decaps.Application.Collections;
using Decaps.Application.Members;
using Decaps.Application.Photos;
using Decaps.Domain.Assistants;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Maintenance;

public sealed class EraseExpired(IExpiredData expired, ICollectionStore collections, IPhotoStore photos, TimeProvider time)
{
    private static readonly TimeSpan TimeToUndo = TimeSpan.FromHours(1);
    private static readonly TimeSpan TimeToArrive = TimeSpan.FromHours(1);

    public async Task ExecuteAsync(CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var attempts = new Attempts(cancellationToken);
        await attempts.TryAsync(() => expired.EraseSessionsAsync(now, cancellationToken));
        await attempts.TryAsync(() => expired.EraseSignUpsAsync(now, cancellationToken));
        await attempts.TryAsync(() => expired.EraseGoogleReturnsAsync(now, cancellationToken));
        await attempts.TryAsync(() => expired.EraseLoginCodesAsync(now - LoginCodeLimits.Memory, cancellationToken));
        await attempts.TryAsync(() => expired.EraseSignInAlertsAsync(now - SignInAlert.Memory, cancellationToken));
        await attempts.TryAsync(() => expired.EraseSentNotificationsAsync(now - SentNotification.Memory, cancellationToken));
        await attempts.TryAsync(() =>
            expired.EraseReceivedNotificationsAsync(now - ReceivedNotification.Memory, cancellationToken));
        await attempts.TryAsync(() => expired.EraseAssistantAccessesAsync(AssistantAccess.ApprovalOfExpired(now), cancellationToken));
        await attempts.TryAsync(() => expired.EraseSuspendedMembersAsync(now - Member.TimeToContest, now, cancellationToken));
        await attempts.TryAsync(() => expired.EraseExclusionsAsync(now, cancellationToken));
        await attempts.TryAsync(() => expired.EraseStrikesAsync(now - Strike.TimeKeptOnceExpired, cancellationToken));
        await attempts.TryAsync(() => expired.EraseHandledReportsAsync(cancellationToken));
        await attempts.TryAsync(() => EraseRemovedBeersAsync(now - TimeToUndo, attempts, cancellationToken));
        await attempts.TryAsync(() => expired.EraseCheersWithoutBeerAsync(cancellationToken));
        await attempts.TryAsync(() => ErasePhotosAsync(now - TimeToArrive, attempts, cancellationToken));
        attempts.ThrowFailures("Some expired data is still there.");
    }

    private async Task EraseRemovedBeersAsync(
        DateTimeOffset until,
        Attempts attempts,
        CancellationToken cancellationToken)
    {
        foreach (var (member, beer) in await expired.ReadRemovedBeersAsync(until, cancellationToken))
        {
            await attempts.TryAsync(() =>
                collections.ChangeAsync(member, beer, collected => collected.Forget(until), cancellationToken));
        }
    }

    private async Task ErasePhotosAsync(
        DateTimeOffset announcedUntil,
        Attempts attempts,
        CancellationToken cancellationToken)
    {
        foreach (var photo in await expired.ReadUnusedPhotosAsync(announcedUntil, cancellationToken))
        {
            await attempts.TryAsync(async () =>
            {
                await photos.EraseAsync(photo, cancellationToken);
                await expired.ForgetPhotoAsync(photo, cancellationToken);
            });
        }
    }
}
