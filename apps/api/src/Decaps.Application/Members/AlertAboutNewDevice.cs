using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class AlertAboutNewDevice(ISignInAlerts alerts, TimeProvider time)
{
    public async Task ExecuteAsync(EmailAddress email, Member member, SignInDevice device)
    {
        var now = time.GetUtcNow();
        if (!member.IsSuspended && !member.IsInFirstDayAt(now))
        {
            await alerts.SendAsync(SignInAlert.Send(member.Id, now), email, device, member.Language);
        }
    }
}
