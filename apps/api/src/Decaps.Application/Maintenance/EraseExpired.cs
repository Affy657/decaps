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
        await expired.EraseSessionsAsync(now, cancellationToken);
        await expired.EraseSignUpsAsync(now, cancellationToken);
        await expired.EraseGoogleReturnsAsync(now, cancellationToken);
        await expired.EraseLoginCodesAsync(now - LoginCodeLimits.Memory, cancellationToken);
        await expired.EraseSignInAlertsAsync(now - SignInAlert.Memory, cancellationToken);
        await expired.EraseSentNotificationsAsync(now - SentNotification.Memory, cancellationToken);
        await expired.EraseAssistantAccessesAsync(AssistantAccess.ApprovalOfExpired(now), cancellationToken);

        await expired.EraseSuspendedMembersAsync(now - Member.TimeToContest, now, cancellationToken);
        await expired.EraseExclusionsAsync(now, cancellationToken);
        await expired.EraseStrikesAsync(now - Strike.TimeKeptOnceExpired, cancellationToken);
        await expired.EraseHandledReportsAsync(cancellationToken);

        var until = now - TimeToUndo;
        foreach (var (member, beer) in await expired.ReadRemovedBeersAsync(until, cancellationToken))
        {
            await collections.ChangeAsync(member, beer, collected => collected.Forget(until), cancellationToken);
        }

        await expired.EraseCheersWithoutBeerAsync(cancellationToken);

        foreach (var photo in await expired.ReadUnusedPhotosAsync(now - TimeToArrive, cancellationToken))
        {
            await photos.EraseAsync(photo, cancellationToken);
            await expired.ForgetPhotoAsync(photo, cancellationToken);
        }
    }
}
