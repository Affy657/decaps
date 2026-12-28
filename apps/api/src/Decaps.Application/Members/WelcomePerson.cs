using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class WelcomePerson(
    IMemberStore members,
    ISessionStore sessions,
    ISignUpStore signUps,
    AlertAboutNewDevice alertAboutNewDevice,
    TimeProvider time)
{
    private static readonly TimeSpan SignUpLifetime = TimeSpan.FromMinutes(30);

    public async Task<OpenSessionResult> ExecuteAsync(
        EmailHash email,
        EmailAddress? address,
        ArrivingBrowser browser,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var token = SessionToken.Generate();
        if (await members.FindByEmailAsync(email, cancellationToken) is { } member)
        {
            var session = Session.OpenAt(now, member, token, browser.Device);
            var open = await sessions.ReadOwnAsync(member, now, cancellationToken);
            await sessions.AddAsync(session, cancellationToken);
            if (address is { } reachable && browser.IsNewBeside(open))
            {
                await alertAboutNewDevice.ExecuteAsync(reachable, session, cancellationToken);
            }

            return new OpenSessionResult.SignedIn(token, session.ExpiresAt);
        }

        if (await members.IsExcludedAsync(email, now, cancellationToken))
        {
            return new OpenSessionResult.Excluded();
        }

        var signUp = SignUp.Start(email, token, now + SignUpLifetime);
        await signUps.AddAsync(signUp, cancellationToken);
        return new OpenSessionResult.ProfileNeeded(token, signUp.ExpiresAt);
    }
}
