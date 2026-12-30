namespace Decaps.Application.Notifications;

public sealed class AnnounceApprovals(IApprovals approvals, DeliverNotification deliverNotification, TimeProvider time)
{
    private static readonly TimeSpan Freshness = TimeSpan.FromDays(1);

    public async Task ExecuteAsync(CancellationToken cancellationToken)
    {
        foreach (var (member, approval) in await approvals.TakeAsync(time.GetUtcNow() - Freshness, cancellationToken))
        {
            await deliverNotification.ExecuteAsync(member, approval, cancellationToken);
        }
    }
}
