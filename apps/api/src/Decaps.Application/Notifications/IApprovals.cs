using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public interface IApprovals
{
    Task<IReadOnlyList<(MemberId Member, Notification Approval)>> TakeAsync(
        DateTimeOffset since,
        CancellationToken cancellationToken);
}
