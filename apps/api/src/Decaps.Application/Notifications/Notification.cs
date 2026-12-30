using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Notifications;

public abstract record Notification
{
    private Notification()
    {
    }

    public sealed record NewFollower(Username Follower) : Notification;

    public sealed record CheerReceived(Username Member, BeerId Beer, string Name) : Notification;

    public sealed record AdditionApproved(BeerId Beer, string Name) : Notification;

    public sealed record PhotoApproved(BeerId Beer, string Name, bool IsInCatalog) : Notification;

    public sealed record ChangeApproved(BeerId Beer, string Name) : Notification;

    public sealed record BeerReceived(Username Sender, BeerId Beer, string? CheckedName) : Notification;

    public sealed record BeerTasted(Username Friend, BeerId Beer, string Name) : Notification;
}
