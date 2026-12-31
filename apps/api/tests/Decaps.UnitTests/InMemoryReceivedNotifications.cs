using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.UnitTests;

internal sealed class InMemoryReceivedNotifications : IReceivedNotificationStore
{
    private readonly HashSet<ReceivedNotificationId> _seen = [];

    public List<ReceivedNotification> Kept { get; } = [];

    public void SeeAll() => _seen.UnionWith(Kept.Select(received => received.Id));

    public DeliverNotification Deliver(InMemoryDevices devices, InMemoryAccounts accounts, TimeProvider time) =>
        new(this, new NotifyMember(devices, accounts, new InMemoryMutedNotifications(), this, devices, time), time);

    public Task KeepAsync(IReadOnlyCollection<ReceivedNotification> received, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        Kept.AddRange(received);
        return Task.CompletedTask;
    }

    public Task<IReadOnlyList<ShownNotification>> ReadAsync(MemberId recipient, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<ShownNotification>>(
        [
            .. Kept.Where(received => received.RecipientId == recipient).Select(received => new ShownNotification(
                received.Id,
                received.Kind,
                Sender: null,
                Beer: null,
                received.ReceivedAt,
                IsNew: !_seen.Contains(received.Id),
                received.EarnedExperience)),
        ]);

    public Task<int> CountNewAsync(MemberId recipient, CancellationToken cancellationToken) =>
        Task.FromResult(Kept.Count(received => received.RecipientId == recipient && !_seen.Contains(received.Id)));

    public Task SeeAsync(
        MemberId recipient,
        DateTimeOffset until,
        DateTimeOffset at,
        CancellationToken cancellationToken) =>
        throw new NotSupportedException();
}
