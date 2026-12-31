using Decaps.Domain.Beers;

namespace Decaps.Domain.Notifications;

public abstract record Notification
{
    private Notification(NotificationKind kind, NotificationSender? from, BeerId? about)
    {
        Kind = kind;
        From = from;
        About = about;
    }

    public NotificationKind Kind { get; }

    public NotificationSender? From { get; }

    public BeerId? About { get; }

    public sealed record NewFollower(NotificationSender Follower)
        : Notification(NotificationKind.NewFollower, Follower, about: null);

    public sealed record CheerReceived(NotificationSender Member, BeerId Beer, string Name)
        : Notification(NotificationKind.CheerReceived, Member, Beer);

    public sealed record AdditionApproved(BeerId Beer, string Name)
        : Notification(NotificationKind.AdditionApproved, from: null, Beer);

    public sealed record PhotoApproved(BeerId Beer, string Name, bool IsInCatalog, bool IsRewarded = true)
        : Notification(NotificationKind.PhotoApproved, from: null, Beer);

    public sealed record ChangeApproved(BeerId Beer, string Name, int EarnedFacts)
        : Notification(NotificationKind.ChangeApproved, from: null, Beer);

    public sealed record SeveralApproved(NotificationKind First, int Count)
        : Notification(First, from: null, about: null);

    public sealed record BeerReceived(NotificationSender Sender, BeerId Beer, string? CheckedName)
        : Notification(NotificationKind.BeerReceived, Sender, Beer);

    public sealed record BeerTasted(NotificationSender Friend, BeerId Beer, string Name)
        : Notification(NotificationKind.BeerTasted, Friend, Beer);
}
