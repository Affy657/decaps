using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public sealed class NotifyMember(
    IDeviceStore devices,
    IMemberStore members,
    IMutedNotificationStore muted,
    IPushSender push,
    TimeProvider time)
{
    public Task<int> ExecuteAsync(MemberId member, Notification notification, CancellationToken cancellationToken) =>
        ExecuteAsync([member], notification, cancellationToken);

    public async Task<int> ExecuteAsync(
        IReadOnlyCollection<MemberId> recipients,
        Notification notification,
        CancellationToken cancellationToken)
    {
        var reached = new List<(Device Device, MemberLanguage Language)>();
        foreach (var member in recipients)
        {
            reached.AddRange(await ReadDevicesAsync(member, notification.Kind, cancellationToken));
        }

        var outcomes = await Task.WhenAll(
            reached.Select(target => push.SendAsync(target.Device, notification, target.Language, cancellationToken)));
        var gone = reached
            .Zip(outcomes)
            .Where(sent => sent.Second == PushOutcome.DeviceGone)
            .Select(sent => sent.First.Device.Address)
            .ToList();
        if (gone.Count > 0)
        {
            await devices.ForgetAsync(gone, cancellationToken);
        }

        return outcomes.Count(outcome => outcome == PushOutcome.Sent);
    }

    private async Task<IEnumerable<(Device Device, MemberLanguage Language)>> ReadDevicesAsync(
        MemberId member,
        NotificationKind kind,
        CancellationToken cancellationToken)
    {
        var reached = await devices.ReadAsync(member, time.GetUtcNow(), cancellationToken);
        if (reached.Count == 0 || (await muted.ReadAsync(member, cancellationToken)).Contains(kind))
        {
            return [];
        }

        var language = (await members.ReadAsync(member, cancellationToken)).Language;
        return reached.Select(device => (device, language));
    }
}
