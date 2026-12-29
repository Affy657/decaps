namespace Decaps.Domain.Members;

public sealed class Session
{
    public const int TokenHashLength = 64;
    public const int MostPerMember = 10;

    private const int IdBytes = 16;

    private static readonly TimeSpan Lifetime = TimeSpan.FromDays(180);
    private static readonly TimeSpan AdminOpening = TimeSpan.FromHours(12);
    private static readonly TimeSpan RecentProof = TimeSpan.FromMinutes(15);

    private Session()
    {
    }

    public string TokenHash { get; private init; } = string.Empty;

    public MemberId MemberId { get; private init; }

    public DateTimeOffset ExpiresAt { get; private init; }

    public DeviceSystem? System { get; private set; }

    public Browser? Browser { get; private set; }

    public DateOnly? LastUsedOn { get; private set; }

    public DateTimeOffset? AdminProvenAt { get; private set; }

    public SessionId Id => new(new Guid(Convert.FromHexString(RandomSecret.Hash(TokenHash)).AsSpan(0, IdBytes)));

    public DateTimeOffset OpenedAt => ExpiresAt - Lifetime;

    public SignInDevice Device => new(System, Browser);

    public static Session OpenAt(DateTimeOffset now, MemberId member, SessionToken token, SignInDevice device)
    {
        var session = Open(member, token, now + Lifetime);
        session.TryUse(device, now);
        return session;
    }

    public static Session Open(MemberId member, SessionToken token, DateTimeOffset expiresAt) =>
        new() { TokenHash = token.Hash(), MemberId = member, ExpiresAt = expiresAt };

    public bool TryUse(SignInDevice device, DateTimeOffset now)
    {
        var today = DateOnly.FromDateTime(now.UtcDateTime);
        if (LastUsedOn >= today)
        {
            return false;
        }

        (System, Browser) = device;
        LastUsedOn = today;
        return true;
    }

    public void ProveAdmin(DateTimeOffset now) => AdminProvenAt = now;

    public void ForgetAdminProof() => AdminProvenAt = null;

    public AdminProof AdminProofAt(DateTimeOffset now) => (now - AdminProvenAt) switch
    {
        { } age when age < RecentProof => AdminProof.Recent,
        { } age when age < AdminOpening => AdminProof.Open,
        _ => AdminProof.None,
    };
}
