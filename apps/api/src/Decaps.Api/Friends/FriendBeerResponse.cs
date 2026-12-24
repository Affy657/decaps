using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record FriendBeerResponse(
    string Username,
    BadgeColor BadgeColor,
    Guid BeerId,
    string BeerName,
    BeerColor? BeerColor,
    BeerFormat Format,
    decimal? Rating,
    DateTimeOffset AddedAt)
{
    public static FriendBeerResponse From(FriendBeer added) => new(
        added.Username.Value,
        added.BadgeColor,
        added.Beer.Id.Value,
        added.Beer.Name,
        added.Beer.Color,
        added.Format,
        added.Rating?.Stars,
        added.AddedAt);
}
