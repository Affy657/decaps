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
        var failures = new List<Exception>();
        await TryAsync(() => expired.EraseSessionsAsync(now, cancellationToken));
        await TryAsync(() => expired.EraseSignUpsAsync(now, cancellationToken));
        await TryAsync(() => expired.EraseGoogleReturnsAsync(now, cancellationToken));
        await TryAsync(() => expired.EraseLoginCodesAsync(now - LoginCodeLimits.Memory, cancellationToken));
        await TryAsync(() => expired.EraseSignInAlertsAsync(now - SignInAlert.Memory, cancellationToken));
        await TryAsync(() => expired.EraseSentNotificationsAsync(now - SentNotification.Memory, cancellationToken));
        await TryAsync(() => expired.EraseAssistantAccessesAsync(AssistantAccess.ApprovalOfExpired(now), cancellationToken));
        await TryAsync(() => expired.EraseSuspendedMembersAsync(now - Member.TimeToContest, now, cancellationToken));
        await TryAsync(() => expired.EraseExclusionsAsync(now, cancellationToken));
        await TryAsync(() => expired.EraseStrikesAsync(now - Strike.TimeKeptOnceExpired, cancellationToken));
        await TryAsync(() => expired.EraseHandledReportsAsync(cancellationToken));
        await TryAsync(() => EraseRemovedBeersAsync(now - TimeToUndo, TryAsync, cancellationToken));
        await TryAsync(() => expired.EraseCheersWithoutBeerAsync(cancellationToken));
        await TryAsync(() => ErasePhotosAsync(now - TimeToArrive, TryAsync, cancellationToken));
        if (failures.Count > 0)
        {
            throw new AggregateException("Some expired data is still there.", failures);
        }

        async Task TryAsync(Func<Task> erase)
        {
            try
            {
                await erase();
            }
            catch (Exception failure) when (!cancellationToken.IsCancellationRequested)
            {
                failures.Add(failure);
            }
        }
    }

    private async Task EraseRemovedBeersAsync(
        DateTimeOffset until,
        Func<Func<Task>, Task> tryAsync,
        CancellationToken cancellationToken)
    {
        foreach (var (member, beer) in await expired.ReadRemovedBeersAsync(until, cancellationToken))
        {
            await tryAsync(() =>
                collections.ChangeAsync(member, beer, collected => collected.Forget(until), cancellationToken));
        }
    }

    private async Task ErasePhotosAsync(
        DateTimeOffset announcedUntil,
        Func<Func<Task>, Task> tryAsync,
        CancellationToken cancellationToken)
    {
        foreach (var photo in await expired.ReadUnusedPhotosAsync(announcedUntil, cancellationToken))
        {
            await tryAsync(async () =>
            {
                await photos.EraseAsync(photo, cancellationToken);
                await expired.ForgetPhotoAsync(photo, cancellationToken);
            });
        }
    }
}
