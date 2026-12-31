using Decaps.Application.Maintenance;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public sealed class TellApprovals(
    ApprovalsToTell toTell,
    IReceivedNotificationStore received,
    IMutedNotificationStore muted,
    NotifyMember notifyMember)
{
    public Task TellCalmAsync(CancellationToken cancellationToken) => TellAsync(toTell.TakeCalm(), cancellationToken);

    public Task TellAllAsync(CancellationToken cancellationToken) => TellAsync(toTell.TakeAll(), cancellationToken);

    private async Task TellAsync(
        IReadOnlyList<(MemberId Member, IReadOnlyList<KeptApproval> Approvals)> waiting,
        CancellationToken cancellationToken)
    {
        var steps = new IndependentSteps(cancellationToken);
        foreach (var (member, approvals) in waiting)
        {
            await steps.TryAsync(() => TellAsync(member, approvals, cancellationToken));
        }

        steps.ThrowFailures("Some members do not know that their additions are approved.");
    }

    private async Task TellAsync(
        MemberId member,
        IReadOnlyList<KeptApproval> approvals,
        CancellationToken cancellationToken)
    {
        var shown = await received.ReadAsync(member, cancellationToken);
        var unseen = shown.Where(notification => notification.IsNew).Select(notification => notification.Id).ToHashSet();
        var mutedKinds = await muted.ReadAsync(member, cancellationToken);
        var told = approvals
            .Where(kept => unseen.Contains(kept.Id) && !mutedKinds.Contains(kept.Approval.Kind))
            .Select(kept => kept.Approval)
            .ToList();
        if (told.Count > 0)
        {
            var notification = told is [var only] ? only : new Notification.SeveralApproved(told[0].Kind, told.Count);
            await notifyMember.ExecuteAsync(member, notification, cancellationToken);
        }
    }
}
