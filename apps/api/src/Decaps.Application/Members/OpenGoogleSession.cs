using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class OpenGoogleSession(
    IGoogleReturnStore returns,
    IMemberStore members,
    IInvitationCheck invitations,
    WelcomePerson welcomePerson,
    TimeProvider time)
{
    public async Task<OpenSessionResult> ExecuteAsync(
        ReturnCode code,
        string screenKey,
        string? invitation,
        CancellationToken cancellationToken)
    {
        var received = await returns.TakeAsync(code, cancellationToken);
        if (received?.Accepts(screenKey, time.GetUtcNow()) != true)
        {
            return new OpenSessionResult.ExpiredCode();
        }

        var isWelcome = invitations.Accepts(invitation)
            || await members.FindByEmailAsync(received.EmailHash, cancellationToken) is not null;
        return isWelcome
            ? await welcomePerson.ExecuteAsync(received.EmailHash, cancellationToken)
            : new OpenSessionResult.NotInvited();
    }
}
