using Decaps.Application.Usage;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;

namespace Decaps.Application.Members;

public sealed class WelcomeMember(
    IMemberStore members,
    ISessionStore sessions,
    IUsage usage,
    AlertAboutNewDevice alertAboutNewDevice,
    TimeProvider time)
{
    public async Task<OpenSessionResult> ExecuteAsync(
        MemberId known,
        EmailAddress? address,
        ArrivingBrowser browser,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var token = SessionToken.Generate();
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
}
