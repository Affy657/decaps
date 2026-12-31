using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Api.Notifications;

public sealed record NotificationResponse(
    Guid Id,
    NotificationKind Kind,
    NotificationSenderResponse? Sender,
    NotificationBeerResponse? Beer,
    DateTimeOffset ReceivedAt,
    bool IsNew,
    int EarnedExperience)
{
    public static NotificationResponse From(ShownNotification shown) => new(
        shown.Id.Value,
        shown.Kind,
        shown.Sender is { } sender ? NotificationSenderResponse.From(sender) : null,
        shown.Beer is { } beer ? NotificationBeerResponse.From(beer) : null,
        shown.ReceivedAt,
        shown.IsNew,
        shown.EarnedExperience);
}

public sealed record NotificationSenderResponse(string Username, BadgeColor BadgeColor, Tier? Tier, string? Photo)
{
    public static NotificationSenderResponse From(ShownMember sender) =>
        new(sender.Username.Value, sender.BadgeColor, sender.Tier, ProfilePhotoEndpoints.AddressOf(sender.Photo));
}

public sealed record NotificationBeerResponse(
    Guid Id,
    string? Name,
    bool IsToFind,
    BeerColor? Color,
    BeerFormat? Format,
    CatalogPhotoResponse? CatalogPhoto)
{
    public static NotificationBeerResponse From(NotifiedBeer shown) => new(
        shown.Beer.Id.Value,
        shown.Beer.Described?.Name,
        shown.IsToFind,
        shown.IsToFind ? null : shown.Beer.Color,
        shown.Format,
        CatalogPhotoResponse.Of(shown.Beer.Described, shown.Format));
}
