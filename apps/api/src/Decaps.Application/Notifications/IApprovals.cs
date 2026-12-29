using Decaps.Domain.Members;

namespace Decaps.Application.Notifications;

public interface IApprovals
{
    Task<IReadOnlyList<(MemberId Member, Notification Approval)>> TakeAsync(
        DateTimeOffset since,
        CancellationToken cancellationToken);
}
