using Decaps.Domain.Photos;

namespace Decaps.Application.Maintenance;

public interface IExpiredData
{
    Task EraseSessionsAsync(DateTimeOffset until, CancellationToken cancellationToken);

    Task EraseSignUpsAsync(DateTimeOffset until, CancellationToken cancellationToken);

    Task EraseGoogleReturnsAsync(DateTimeOffset until, CancellationToken cancellationToken);

    Task EraseLoginCodesAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken);

    Task EraseSignInAlertsAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken);

    Task EraseSentNotificationsAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken);

    Task EraseReceivedNotificationsAsync(DateTimeOffset receivedUntil, CancellationToken cancellationToken);

    Task EraseAssistantAccessesAsync(DateTimeOffset approvedUntil, CancellationToken cancellationToken);

    Task EraseSuspendedMembersAsync(
        DateTimeOffset suspendedUntil,
        DateTimeOffset now,
        CancellationToken cancellationToken);

    Task EraseExclusionsAsync(DateTimeOffset until, CancellationToken cancellationToken);

    Task EraseStrikesAsync(DateTimeOffset expiredUntil, CancellationToken cancellationToken);

    Task EraseHandledReportsAsync(CancellationToken cancellationToken);

    Task EraseCheersWithoutBeerAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<PhotoName>> ReadUnusedPhotosAsync(DateTimeOffset announcedUntil, CancellationToken cancellationToken);

    Task ForgetPhotoAsync(PhotoName photo, CancellationToken cancellationToken);

    Task<IReadOnlyList<RemovedBeer>> ReadRemovedBeersAsync(DateTimeOffset until, CancellationToken cancellationToken);
}
