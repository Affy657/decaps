namespace Decaps.Application.Maintenance;

public interface IExpiredData
{
    Task EraseSessionsAsync(DateTimeOffset until, CancellationToken cancellationToken);

    Task EraseSignUpsAsync(DateTimeOffset until, CancellationToken cancellationToken);

    Task EraseGoogleReturnsAsync(DateTimeOffset until, CancellationToken cancellationToken);

    Task EraseLoginCodesAsync(DateTimeOffset sentUntil, CancellationToken cancellationToken);

    Task<IReadOnlyList<RemovedBeer>> ReadRemovedBeersAsync(DateTimeOffset until, CancellationToken cancellationToken);
}
