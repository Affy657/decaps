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
        var steps = new IndependentSteps(cancellationToken);
        await steps.TryAsync(() => expired.EraseSessionsAsync(now, cancellationToken));
        await steps.TryAsync(() => expired.EraseSignUpsAsync(now, cancellationToken));
        await steps.TryAsync(() => expired.EraseGoogleReturnsAsync(now, cancellationToken));
        await steps.TryAsync(() => expired.EraseLoginCodesAsync(now - LoginCodeLimits.Memory, cancellationToken));
        await steps.TryAsync(() => expired.EraseSignInAlertsAsync(now - SignInAlert.Memory, cancellationToken));
        await steps.TryAsync(() => expired.EraseSentNotificationsAsync(now - SentNotification.Memory, cancellationToken));
        await steps.TryAsync(() =>
            expired.EraseReceivedNotificationsAsync(now - ReceivedNotification.Memory, cancellationToken));
        await steps.TryAsync(() => expired.EraseAssistantAccessesAsync(AssistantAccess.ApprovalOfExpired(now), cancellationToken));
        await steps.TryAsync(() => expired.EraseSuspendedMembersAsync(now - Member.TimeToContest, now, cancellationToken));
        await steps.TryAsync(() => expired.EraseExclusionsAsync(now, cancellationToken));
        await steps.TryAsync(() => expired.EraseStrikesAsync(now - Strike.TimeKeptOnceExpired, cancellationToken));
        await steps.TryAsync(() => expired.EraseHandledReportsAsync(cancellationToken));
        await steps.TryAsync(() => EraseRemovedBeersAsync(now - TimeToUndo, steps, cancellationToken));
        await steps.TryAsync(() => expired.EraseCheersWithoutBeerAsync(cancellationToken));
        await steps.TryAsync(() => ErasePhotosAsync(now - TimeToArrive, steps, cancellationToken));
        steps.ThrowFailures("Some expired data is still there.");
    }

    private async Task EraseRemovedBeersAsync(
        DateTimeOffset until,
        IndependentSteps steps,
        CancellationToken cancellationToken)
    {
        foreach (var (member, beer) in await expired.ReadRemovedBeersAsync(until, cancellationToken))
        {
            await steps.TryAsync(() =>
                collections.ChangeAsync(member, beer, collected => collected.Forget(until), cancellationToken));
        }
    }

    private async Task ErasePhotosAsync(
        DateTimeOffset announcedUntil,
        IndependentSteps steps,
        CancellationToken cancellationToken)
    {
        foreach (var photo in await expired.ReadUnusedPhotosAsync(announcedUntil, cancellationToken))
        {
            await steps.TryAsync(async () =>
            {
                await photos.EraseAsync(photo, cancellationToken);
                await expired.ForgetPhotoAsync(photo, cancellationToken);
            });
        }
    }
}
