using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class OpenSession(
    ILoginCodeStore codes,
    IMemberStore members,
    ISessionStore sessions,
    ISignUpStore signUps,
    IIdentityHasher hasher,
    TimeProvider time)
{
    private static readonly TimeSpan SignUpLifetime = TimeSpan.FromMinutes(30);

    public async Task<OpenSessionResult> ExecuteAsync(
        EmailAddress address,
        LoginDigits digits,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var email = hasher.Hash(address);
        var attempt = await codes.TakeAttemptAsync(email, now, cancellationToken);
        if (attempt is null)
        {
            return new OpenSessionResult.ExpiredCode();
        }

        if (attempt.CodeHash != hasher.Hash(email, digits))
        {
            return attempt.AttemptsLeft > 0 ? new OpenSessionResult.WrongCode() : new OpenSessionResult.ExpiredCode();
        }

        return await codes.TryUseAsync(attempt.Code, now, cancellationToken)
            ? await WelcomeAsync(email, now, cancellationToken)
            : new OpenSessionResult.ExpiredCode();
    }

    private async Task<OpenSessionResult> WelcomeAsync(
        EmailHash email,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var token = SessionToken.Generate();
        if (await members.FindByEmailAsync(email, cancellationToken) is { } member)
        {
            var session = Session.OpenAt(now, member, token);
            await sessions.AddAsync(session, cancellationToken);
            return new OpenSessionResult.SignedIn(token, session.ExpiresAt);
        }

        var signUp = SignUp.Start(email, token, now + SignUpLifetime);
        await signUps.AddAsync(signUp, cancellationToken);
        return new OpenSessionResult.ProfileNeeded(token, signUp.ExpiresAt);
    }
}
