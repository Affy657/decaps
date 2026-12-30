using Decaps.Application.Usage;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;

namespace Decaps.Application.Members;

public sealed class WelcomePerson(
    IMemberStore members,
    ISessionStore sessions,
    ISignUpStore signUps,
    IIdentityHasher hasher,
    IUsage usage,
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
        if (await members.FindByEmailAsync(email, cancellationToken) is { } known)
        {
            var session = Session.OpenAt(now, known, token, browser.Device);
            var member = await members.ReadAsync(known, cancellationToken);
            var open = await sessions.ReadOwnAsync(known, now, cancellationToken);
            await sessions.AddAsync(session, cancellationToken);
            await usage.CountMembersAsync(Week.Of(now), cancellationToken);
            if (address is { } reachable && browser.IsNewBeside(open))
            {
                await alertAboutNewDevice.ExecuteAsync(reachable, member, session.Device);
            }

            return new OpenSessionResult.SignedIn(token, session.ExpiresAt);
        }

        var mailbox = address is { } written ? hasher.Hash(written.Mailbox) : email;
        if (await members.IsExcludedAsync(email, mailbox, now, cancellationToken))
        {
            return new OpenSessionResult.Excluded();
        }

        var signUp = SignUp.Start(email, token, now + SignUpLifetime, mailbox);
        await signUps.AddAsync(signUp, cancellationToken);
        return new OpenSessionResult.ProfileNeeded(token, signUp.ExpiresAt);
    }
}
