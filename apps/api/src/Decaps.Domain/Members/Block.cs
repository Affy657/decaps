using System.Diagnostics.CodeAnalysis;

namespace Decaps.Domain.Members;

public sealed class Block
{
    private Block()
    {
    }

    public MemberId BlockerId { get; private init; }

    public MemberId BlockedId { get; private init; }

    public DateTimeOffset Since { get; private init; }

    public static bool TryStart(
        MemberId blocker,
        MemberId blocked,
        DateTimeOffset since,
        [NotNullWhen(true)] out Block? block)
    {
        block = blocker == blocked ? null : new Block { BlockerId = blocker, BlockedId = blocked, Since = since };
        return block is not null;
    }
}
