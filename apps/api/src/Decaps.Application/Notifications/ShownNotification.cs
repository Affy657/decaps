using Decaps.Application.Beers;
using Decaps.Application.Members;
using Decaps.Domain.Beers;
using Decaps.Domain.Notifications;

namespace Decaps.Application.Notifications;

public sealed record ShownNotification(
    ReceivedNotificationId Id,
    NotificationKind Kind,
    ShownMember? Sender,
    NotifiedBeer? Beer,
    DateTimeOffset ReceivedAt,
    bool IsNew,
    int EarnedExperience);

public sealed record NotifiedBeer(SeenBeer Beer, bool IsToFind, BeerFormat? Format);
