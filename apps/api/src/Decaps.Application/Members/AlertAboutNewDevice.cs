using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class AlertAboutNewDevice(IMemberStore members, ISignInAlerts alerts, TimeProvider time)
{
    public async Task ExecuteAsync(EmailAddress email, Session opened, CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var member = await members.ReadAsync(opened.MemberId, cancellationToken);
        if (!member.IsSuspended && !member.IsInFirstDayAt(now))
        {
            await alerts.SendAsync(SignInAlert.Send(member.Id, now), email, opened.Device, member.Language);
        }
    }
}
