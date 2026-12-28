using System.Diagnostics.CodeAnalysis;
using Decaps.Domain.Members;

namespace Decaps.Domain.Collections;

public sealed class Cheer
{
    private Cheer()
    {
    }

    public MemberId FriendId { get; private init; }

    public ScanId ScanId { get; private init; }

    public MemberId MemberId { get; private init; }

    public DateTimeOffset RaisedAt { get; private init; }

    public static bool TryRaise(
        MemberId member,
        MemberId friend,
        ScanId scan,
        DateTimeOffset at,
        [NotNullWhen(true)] out Cheer? cheer)
    {
        cheer = member == friend
            ? null
            : new Cheer { FriendId = friend, ScanId = scan, MemberId = member, RaisedAt = at };
        return cheer is not null;
    }
}
