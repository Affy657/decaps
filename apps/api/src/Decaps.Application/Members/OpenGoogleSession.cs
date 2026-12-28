using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class OpenGoogleSession(
    IGoogleReturnStore returns,
    IEmailSeal emailSeal,
    PrivateBeta beta,
    WelcomePerson welcomePerson,
    TimeProvider time)
{
    public async Task<OpenSessionResult> ExecuteAsync(
        ReturnCode code,
        string screenKey,
        string? invitation,
        ArrivingBrowser browser,
        CancellationToken cancellationToken)
    {
        var received = await returns.TakeAsync(code, cancellationToken);
        if (received?.Accepts(screenKey, time.GetUtcNow()) != true)
        {
            return new OpenSessionResult.ExpiredCode();
        }

        if (!await beta.WelcomesAsync(received.EmailHash, invitation, cancellationToken))
        {
            return new OpenSessionResult.NotInvited();
        }

        var address = emailSeal.Open(received.SealedEmail, code);
        return await welcomePerson.ExecuteAsync(received.EmailHash, address, browser, cancellationToken);
    }
}
