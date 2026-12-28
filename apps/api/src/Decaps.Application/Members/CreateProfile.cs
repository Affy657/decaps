using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class CreateProfile(ISignUpStore signUps, IMemberStore members, TimeProvider time)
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

        var member = Member.Join(profile.Username, signUp.EmailHash, profile.BadgeColor, profile.Language, now);
        var token = SessionToken.Generate();
        var session = Session.OpenAt(now, member.Id, token, device);
        return await members.TryJoinAsync(member, session, signUp, cancellationToken) switch
        {
            JoinOutcome.Joined => new CreateProfileResult.Created(member, token, session.ExpiresAt),
            JoinOutcome.UsernameTaken => new CreateProfileResult.UsernameTaken(),
            _ => new CreateProfileResult.SignUpExpired(),
        };
    }
}
