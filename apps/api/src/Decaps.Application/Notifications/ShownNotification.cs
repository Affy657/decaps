using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Domain.Photos;

namespace Decaps.Application.Notifications;

public sealed record ShownNotification(
    ReceivedNotificationId Id,
    NotificationKind Kind,
    NotifyingMember? Sender,
    NotifiedBeer? Beer,
    DateTimeOffset ReceivedAt,
    bool IsNew);

public sealed record NotifyingMember(Username Username, BadgeColor BadgeColor, Tier? Tier, PhotoName? Photo);

public sealed record NotifiedBeer(SeenBeer Beer, bool IsToFind, BeerFormat? Format);
