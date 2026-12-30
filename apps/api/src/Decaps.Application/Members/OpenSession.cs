using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class OpenSession(
    ILoginCodeStore codes,
    WelcomePerson welcomePerson,
    IIdentityHasher hasher,
    TimeProvider time)
{
    public async Task<OpenSessionResult> ExecuteAsync(
        EmailAddress address,
        LoginDigits digits,
        string? screenKey,
        ArrivingBrowser browser,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var email = hasher.Hash(address);
        ScreenHash? screen = screenKey is null ? null : ScreenHash.Of(screenKey);
        var attempt = await codes.TakeAttemptAsync(email, screen, now, cancellationToken);
        if (attempt is null)
        {
            return new OpenSessionResult.ExpiredCode();
        }

        if (!attempt.IsEmailed || attempt.CodeHash != hasher.Hash(email, digits))
        {
            return attempt.AttemptsLeft > 0 ? new OpenSessionResult.WrongCode() : new OpenSessionResult.ExpiredCode();
        }

        return await codes.TryUseAsync(attempt.Code, now, cancellationToken)
            ? await welcomePerson.ExecuteAsync(email, address, browser, cancellationToken)
            : new OpenSessionResult.ExpiredCode();
    }
}
