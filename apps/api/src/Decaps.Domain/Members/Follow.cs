using System.Diagnostics.CodeAnalysis;

namespace Decaps.Domain.Members;

public sealed class Follow
{
    private Follow()
    {
    }

    public MemberId FollowerId { get; private init; }

    public MemberId FollowedId { get; private init; }

    public DateTimeOffset Since { get; private init; }

    public static bool TryStart(
        MemberId follower,
        MemberId followed,
        DateTimeOffset since,
        [NotNullWhen(true)] out Follow? follow)
    {
        follow = follower == followed ? null : new Follow { FollowerId = follower, FollowedId = followed, Since = since };
        return follow is not null;
    }
}
