using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Domain.Notifications;

public sealed class ReceivedNotification
{
    public static readonly TimeSpan Memory = TimeSpan.FromDays(30);

    private const int FactsOfAnEarlierVersion = 1;

    private ReceivedNotification()
    {
    }

    public ReceivedNotificationId Id { get; private init; }

    public MemberId RecipientId { get; private init; }

    public NotificationKind Kind { get; private init; }

    public MemberId? SenderId { get; private init; }

    public BeerId? BeerId { get; private init; }

    public DateTimeOffset ReceivedAt { get; private init; }

    public int? EarnedFacts { get; private init; }

    public int EarnedExperience => Kind switch
    {
        NotificationKind.AdditionApproved => CatalogHelp.NewBeerExperience,
        NotificationKind.PhotoApproved => (EarnedFacts ?? FactsOfAnEarlierVersion) * CatalogHelp.PhotoExperience,
        NotificationKind.ChangeApproved =>
            (EarnedFacts ?? FactsOfAnEarlierVersion) * CatalogHelp.CorrectionExperience,
        _ => 0,
    };

    public static ReceivedNotification Of(Notification notification, MemberId recipient, DateTimeOffset at) => new()
    {
        Id = new ReceivedNotificationId(Guid.CreateVersion7()),
        RecipientId = recipient,
        Kind = notification.Kind,
        SenderId = notification.From?.Id,
        BeerId = notification.About,
        ReceivedAt = at,
        EarnedFacts = FactsEarnedBy(notification),
    };

    private static int? FactsEarnedBy(Notification notification) => notification switch
    {
        Notification.ChangeApproved change => change.EarnedFacts,
        Notification.PhotoApproved { IsRewarded: false } => 0,
        _ => null,
    };
}
