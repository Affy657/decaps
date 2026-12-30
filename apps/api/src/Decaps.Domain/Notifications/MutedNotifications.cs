using Decaps.Domain.Members;

namespace Decaps.Domain.Notifications;

public sealed class MutedNotifications
{
    private MutedNotifications()
    {
    }

    public MemberId MemberId { get; private init; }

    public IReadOnlyList<NotificationKind> Kinds { get; private init; } = [];

    public static MutedNotifications Of(MemberId member, IEnumerable<NotificationKind> kinds) =>
        new() { MemberId = member, Kinds = [.. kinds.Distinct().Order()] };
}
