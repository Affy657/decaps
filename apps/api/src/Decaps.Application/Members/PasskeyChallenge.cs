namespace Decaps.Application.Members;

public sealed record PasskeyChallenge(string Value, string? MemberHandle, DateTimeOffset IssuedAt)
{
    private static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(5);

    public bool IsFor(string? memberHandle, DateTimeOffset now) => MemberHandle == memberHandle && IssuedAt + Lifetime > now;
}
