using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public interface IPushSender
{
    Task<PushOutcome> SendAsync(
        Device device,
        Notification notification,
        MemberLanguage language,
        int? newCount,
        CancellationToken cancellationToken);
}
