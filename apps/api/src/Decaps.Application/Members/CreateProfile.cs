using Decaps.Application.Usage;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;

namespace Decaps.Application.Members;

public sealed class CreateProfile(ISignUpStore signUps, IMemberStore members, IUsage usage, TimeProvider time)
{
    public async Task<CreateProfileResult> ExecuteAsync(
        SessionToken signUpToken,
        NewProfile profile,
        SignInDevice device,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var signUp = await signUps.FindAsync(signUpToken, cancellationToken);
        if (signUp is null || signUp.ExpiresAt <= now)
        {
            return new CreateProfileResult.SignUpExpired();
        }

        if (profile.Username.IsAddressOfTheApp)
        {
            return new CreateProfileResult.UsernameTaken();
        }

        var member = Member.Join(
            profile.Username,
            signUp.EmailHash,
            profile.BadgeColor,
            profile.Language,
            now,
            signUp.MailboxHash);
        var token = SessionToken.Generate();
        var session = Session.OpenAt(now, member.Id, token, device);
        switch (await members.TryJoinAsync(member, session, signUp, cancellationToken))
        {
            case JoinOutcome.Joined:
                await usage.CountMembersAsync(Week.Of(now), cancellationToken);
                return new CreateProfileResult.Created(member, token, session.ExpiresAt);
            case JoinOutcome.UsernameTaken:
                return new CreateProfileResult.UsernameTaken();
            default:
                return new CreateProfileResult.SignUpExpired();
        }
    }
}
