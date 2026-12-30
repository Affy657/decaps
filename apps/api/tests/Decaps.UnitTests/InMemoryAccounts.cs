using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryAccounts : ILoginCodeStore, IMemberStore, ISessionStore, ISignUpStore, IIdentityHasher
{
    public List<LoginCode> Codes { get; } = [];

    public List<Member> Members { get; } = [];

    public List<Session> Sessions { get; } = [];

    public List<Session> KeptUses { get; } = [];

    public List<SignUp> SignUps { get; } = [];

    public List<Exclusion> Exclusions { get; } = [];

    public InMemoryUsage Usage { get; } = new();

    public WelcomePerson WelcomePerson(SentAlerts alerts, DateTimeOffset now) =>
        new(this, this, this, WelcomeMember(alerts, now), new FixedTime(now));

    public WelcomeMember WelcomeMember(SentAlerts alerts, DateTimeOffset now)
    {
        var time = new FixedTime(now);
        return new WelcomeMember(this, this, Usage, new AlertAboutNewDevice(alerts, time), time);
    }

    public EmailHash Hash(EmailAddress email) => new($"hash of {email.Value}");

    public string Hash(EmailHash email, LoginDigits digits) => $"{digits.Value} for {email.Value}";

    public VisitorHash HashVisitor(string address) => new($"hash of {address}");

    public Task<LoginCodeAnswer> AddUnlessTooManyAsync(LoginCode code, CancellationToken cancellationToken)
    {
        var history = new LoginCodeHistory(
            [
                .. Codes.Where(other => other.EmailHash == code.EmailHash && other.Visitor == code.Visitor)
                    .Select(other => other.SentAt),
            ],
            [.. Codes.Where(other => other.EmailHash == code.EmailHash).Select(other => other.SentAt)],
            [.. Codes.Where(other => other.IsEmailed).Select(other => other.SentAt)],
            [.. Codes.Where(other => other.IsInvited).Select(other => other.SentAt)]);
        var answer = LoginCodeLimits.AnswerTo(code, history);
        if (answer is LoginCodeAnswer.Allowed)
        {
            Codes.Add(code);
        }

        return Task.FromResult(answer);
    }

    public Task<LoginAttempt?> TakeAttemptAsync(
        EmailHash email,
        ScreenHash? screen,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var latest = Codes
            .Where(code => code.EmailHash == email && code.Screen == screen)
            .MaxBy(code => code.SentAt);
        if (latest is null || latest.AttemptsLeft == 0 || latest.ExpiresAt <= now)
        {
            return Task.FromResult<LoginAttempt?>(null);
        }

        typeof(LoginCode).GetProperty(nameof(LoginCode.AttemptsLeft))!.SetValue(latest, latest.AttemptsLeft - 1);
        return Task.FromResult<LoginAttempt?>(new LoginAttempt(latest.Id, latest.CodeHash, latest.IsEmailed, latest.AttemptsLeft));
    }

    public Task<bool> TryUseAsync(LoginCodeId code, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var used = Codes.Single(candidate => candidate.Id == code);
        var isStillValid = used.ExpiresAt > now;
        typeof(LoginCode).GetProperty(nameof(LoginCode.ExpiresAt))!.SetValue(used, used.SentAt);
        return Task.FromResult(isStillValid);
    }

    public Task<MemberId?> FindByEmailAsync(EmailHash email, CancellationToken cancellationToken) =>
        Task.FromResult(Members.Find(member => member.EmailHash == email)?.Id);

    public Task<Member> ReadAsync(MemberId member, CancellationToken cancellationToken) =>
        Task.FromResult(Members.Single(candidate => candidate.Id == member));

    public Task<bool> IsExcludedAsync(
        EmailHash email,
        EmailHash mailbox,
        DateTimeOffset now,
        CancellationToken cancellationToken) =>
        Task.FromResult(Exclusions.Exists(exclusion => exclusion.EmailHash == email && exclusion.EndsAt > now));

    public Task RemoveAsync(MemberId member, CancellationToken cancellationToken)
    {
        Members.RemoveAll(candidate => candidate.Id == member);
        return Task.CompletedTask;
    }

    public Task<Member?> TryEditAsync(MemberId member, ProfileChanges changes, CancellationToken cancellationToken)
    {
        if (Members.Exists(other => other.Id != member && other.Username == changes.Username))
        {
            return Task.FromResult<Member?>(null);
        }

        var edited = Members.Single(candidate => candidate.Id == member);
        changes.ApplyTo(edited);
        return Task.FromResult<Member?>(edited);
    }

    public Task<JoinOutcome> TryJoinAsync(
        Member member,
        Session session,
        SignUp signUp,
        CancellationToken cancellationToken)
    {
        if (Members.Exists(other => other.Username == member.Username))
        {
            return Task.FromResult(JoinOutcome.UsernameTaken);
        }

        if (!SignUps.Remove(signUp))
        {
            return Task.FromResult(JoinOutcome.SignUpUsed);
        }

        Members.Add(member);
        Sessions.Add(session);
        return Task.FromResult(JoinOutcome.Joined);
    }

    public Task<OpenedSession?> FindOpenedAsync(SessionToken token, CancellationToken cancellationToken) =>
        Task.FromResult(Sessions
            .Where(session => session.TokenHash == token.Hash())
            .Select(session => new OpenedSession(
                session,
                Members.Single(member => member.Id == session.MemberId).IsSuspended))
            .SingleOrDefault());

    public Task AddAsync(Session session, CancellationToken cancellationToken)
    {
        Sessions.Add(session);
        return Task.CompletedTask;
    }

    public Task<IReadOnlyList<Session>> ReadOwnAsync(
        MemberId member,
        DateTimeOffset now,
        CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<Session>>(
            [.. Sessions.Where(session => session.MemberId == member && session.ExpiresAt > now)]);

    public Task KeepUseAsync(Session session, CancellationToken cancellationToken)
    {
        KeptUses.Add(session);
        return Task.CompletedTask;
    }

    public Task KeepAdminProofAsync(Session session, CancellationToken cancellationToken) => Task.CompletedTask;

    public Task ForgetAdminProofsAsync(MemberId member, CancellationToken cancellationToken)
    {
        Sessions.FindAll(session => session.MemberId == member).ForEach(session => session.ForgetAdminProof());
        return Task.CompletedTask;
    }

    public Task<bool> RemoveAsync(Session session, CancellationToken cancellationToken) =>
        Task.FromResult(Sessions.Remove(session));

    public Task RemoveOthersAsync(MemberId member, SessionToken kept, CancellationToken cancellationToken)
    {
        Sessions.RemoveAll(session => session.MemberId == member && session.TokenHash != kept.Hash());
        return Task.CompletedTask;
    }

    public Task RemoveAsync(SessionToken token, CancellationToken cancellationToken)
    {
        Sessions.RemoveAll(session => session.TokenHash == token.Hash());
        return Task.CompletedTask;
    }

    Task<SignUp?> ISignUpStore.FindAsync(SessionToken token, CancellationToken cancellationToken) =>
        Task.FromResult(SignUps.Find(signUp => signUp.TokenHash == token.Hash()));

    Task ISignUpStore.RemoveAsync(SessionToken token, CancellationToken cancellationToken)
    {
        SignUps.RemoveAll(signUp => signUp.TokenHash == token.Hash());
        return Task.CompletedTask;
    }

    public Task AddAsync(SignUp signUp, CancellationToken cancellationToken)
    {
        SignUps.Add(signUp);
        return Task.CompletedTask;
    }
}
