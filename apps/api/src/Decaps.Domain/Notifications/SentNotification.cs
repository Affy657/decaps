using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Domain.Notifications;

public sealed class SentNotification
{
    public const int SubjectLength = 50;

    public static readonly TimeSpan Memory = TimeSpan.FromDays(1);

    private SentNotification()
    {
    }

    public MemberId RecipientId { get; private init; }

    public MemberId SenderId { get; private init; }

    public string Subject { get; private init; } = string.Empty;

    public DateTimeOffset SentAt { get; private init; }

    public static SentNotification OfFollow(MemberId sender, MemberId recipient, DateTimeOffset at) =>
        new() { RecipientId = recipient, SenderId = sender, Subject = "follow", SentAt = at };

    public static SentNotification OfCheer(MemberId sender, MemberId recipient, BeerId beer, DateTimeOffset at) =>
        new() { RecipientId = recipient, SenderId = sender, Subject = $"cheer:{beer.Value}", SentAt = at };
}
