using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class WelcomePerson(
    IMemberStore members,
    ISignUpStore signUps,
    IIdentityHasher hasher,
    WelcomeMember welcomeMember,
    TimeProvider time)
{
    private static readonly TimeSpan SignUpLifetime = TimeSpan.FromMinutes(30);

    public async Task<OpenSessionResult> ExecuteAsync(
        EmailHash email,
        EmailAddress? address,
        ArrivingBrowser browser,
        CancellationToken cancellationToken)
    {
        if (await members.FindByEmailAsync(email, cancellationToken) is { } known)
        {
            return await welcomeMember.ExecuteAsync(known, address, browser, cancellationToken);
        }

        var now = time.GetUtcNow();
        var mailbox = address is { } written ? hasher.Hash(written.Mailbox) : email;
        if (await members.IsExcludedAsync(email, mailbox, now, cancellationToken))
        {
            return new OpenSessionResult.Excluded();
        }

        var token = SessionToken.Generate();
        var signUp = SignUp.Start(email, token, now + SignUpLifetime, mailbox);
        await signUps.AddAsync(signUp, cancellationToken);
        return new OpenSessionResult.ProfileNeeded(token, signUp.ExpiresAt);
    }
}
