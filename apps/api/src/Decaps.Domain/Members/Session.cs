namespace Decaps.Domain.Members;

public sealed class Session
{
    public const int TokenHashLength = 64;

    private static readonly TimeSpan Lifetime = TimeSpan.FromDays(180);

    private Session()
    {
    }

    public string TokenHash { get; private init; } = string.Empty;

    public MemberId MemberId { get; private init; }

    public DateTimeOffset ExpiresAt { get; private init; }

    public static Session OpenAt(DateTimeOffset now, MemberId member, SessionToken token) =>
        Open(member, token, now + Lifetime);

    public static Session Open(MemberId member, SessionToken token, DateTimeOffset expiresAt) =>
        new() { TokenHash = token.Hash(), MemberId = member, ExpiresAt = expiresAt };
}
