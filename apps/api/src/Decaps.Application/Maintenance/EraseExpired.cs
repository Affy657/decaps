using Decaps.Application.Collections;
using Decaps.Application.Members;

namespace Decaps.Application.Maintenance;

public sealed class EraseExpired(IExpiredData expired, ICollectionStore collections, TimeProvider time)
{
    private static readonly TimeSpan TimeToUndo = TimeSpan.FromHours(1);

    public async Task ExecuteAsync(CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        await expired.EraseSessionsAsync(now, cancellationToken);
        await expired.EraseSignUpsAsync(now, cancellationToken);
        await expired.EraseGoogleReturnsAsync(now, cancellationToken);
        await expired.EraseLoginCodesAsync(now - LoginCodeLimits.Memory, cancellationToken);

        var until = now - TimeToUndo;
        foreach (var (member, beer) in await expired.ReadRemovedBeersAsync(until, cancellationToken))
        {
            await collections.ChangeAsync(member, beer, collected => collected.Forget(until), cancellationToken);
        }
    }
}
