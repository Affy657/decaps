using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class OpenGoogleSession(
    IGoogleReturnStore returns,
    PrivateBeta beta,
    WelcomePerson welcomePerson,
    TimeProvider time)
{
    public async Task<OpenSessionResult> ExecuteAsync(
        ReturnCode code,
        string screenKey,
        string? invitation,
        SignInDevice device,
        CancellationToken cancellationToken)
    {
        var received = await returns.TakeAsync(code, cancellationToken);
        if (received?.Accepts(screenKey, time.GetUtcNow()) != true)
        {
            return new OpenSessionResult.ExpiredCode();
        }

        return await beta.WelcomesAsync(received.EmailHash, invitation, cancellationToken)
            ? await welcomePerson.ExecuteAsync(received.EmailHash, device, cancellationToken)
            : new OpenSessionResult.NotInvited();
    }
}
