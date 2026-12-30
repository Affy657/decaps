using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.UnitTests;

internal sealed class InMemoryReceivedNotifications : IReceivedNotificationStore
{
    public List<ReceivedNotification> Kept { get; } = [];

    public DeliverNotification Deliver(InMemoryDevices devices, InMemoryAccounts accounts, TimeProvider time) =>
        new(this, new NotifyMember(devices, accounts, new InMemoryMutedNotifications(), this, devices, time), time);

    public Task KeepAsync(IReadOnlyCollection<ReceivedNotification> received, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        Kept.AddRange(received);
        return Task.CompletedTask;
    }

    public Task<IReadOnlyList<ShownNotification>> ReadAsync(MemberId recipient, CancellationToken cancellationToken) =>
        throw new NotSupportedException();

    public Task<int> CountNewAsync(MemberId recipient, CancellationToken cancellationToken) =>
        Task.FromResult(Kept.Count(received => received.RecipientId == recipient));

    public Task SeeAsync(
        MemberId recipient,
        DateTimeOffset until,
        DateTimeOffset at,
        CancellationToken cancellationToken) =>
        throw new NotSupportedException();
}
