using Decaps.Domain.Members;

namespace Decaps.Application.Notifications;

public interface IPushSender
{
    Task<PushOutcome> SendAsync(
        Device device,
        Notification notification,
        MemberLanguage language,
        CancellationToken cancellationToken);
}
