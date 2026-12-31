using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public sealed class AnnounceApprovals(
    IApprovals approvals,
    IReceivedNotificationStore received,
    ApprovalsToTell toTell,
    TimeProvider time)
{
    private static readonly TimeSpan Freshness = TimeSpan.FromDays(1);

    public async Task ExecuteAsync(CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        foreach (var (member, approval) in await approvals.TakeAsync(now - Freshness, cancellationToken))
        {
            var kept = ReceivedNotification.Of(approval, member, now);
            await received.KeepAsync([kept], cancellationToken);
            toTell.Add(member, new KeptApproval(kept.Id, approval));
        }
    }
}
