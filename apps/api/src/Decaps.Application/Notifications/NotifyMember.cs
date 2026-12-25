using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Application.Notifications;

public sealed class NotifyMember(IDeviceStore devices, IMemberStore members, IPushSender push, TimeProvider time)
{
    public async Task ExecuteAsync(MemberId member, Notification notification, CancellationToken cancellationToken)
    {
        var reached = await devices.ReadAsync(member, time.GetUtcNow(), cancellationToken);
        if (reached.Count == 0)
        {
            return;
        }

        var language = (await members.ReadAsync(member, cancellationToken)).Language;
        var outcomes = await Task.WhenAll(
            reached.Select(device => push.SendAsync(device, notification, language, cancellationToken)));
        var gone = reached
            .Zip(outcomes)
            .Where(sent => sent.Second == PushOutcome.DeviceGone)
            .Select(sent => sent.First.Address)
            .ToList();
        if (gone.Count > 0)
        {
            await devices.ForgetAsync(gone, cancellationToken);
        }
    }
}
