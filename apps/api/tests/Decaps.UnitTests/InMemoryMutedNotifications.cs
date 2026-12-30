using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.UnitTests;

internal sealed class InMemoryMutedNotifications : IMutedNotificationStore
{
    private readonly Dictionary<MemberId, IReadOnlyCollection<NotificationKind>> _muted = [];

    public void Mute(Member member, params NotificationKind[] kinds) => _muted[member.Id] = kinds;

    public Task<IReadOnlyCollection<NotificationKind>> ReadAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(_muted.GetValueOrDefault(member, []));

    public Task ReplaceAsync(MutedNotifications muted, CancellationToken cancellationToken) =>
        throw new NotSupportedException();
}
