using Decaps.Domain.Members;

namespace Decaps.Application.Notifications;

public interface IApprovedAdditions
{
    Task<IReadOnlyList<(MemberId Member, Notification.AdditionApproved Approval)>> TakeAsync(
        DateTimeOffset since,
        CancellationToken cancellationToken);
}
