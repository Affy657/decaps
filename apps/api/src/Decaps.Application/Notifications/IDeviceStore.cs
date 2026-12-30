using Decaps.Domain.Members;

namespace Decaps.Application.Notifications;

public interface IDeviceStore
{
    Task KeepAsync(Device device, CancellationToken cancellationToken);

    Task RemoveAsync(SessionToken session, CancellationToken cancellationToken);

    Task ForgetAsync(IReadOnlyCollection<PushAddress> addresses, CancellationToken cancellationToken);

    Task<IReadOnlyList<ReachedDevice>> ReadAsync(
        MemberId member,
        DateTimeOffset now,
        CancellationToken cancellationToken);
}
