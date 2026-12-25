using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record FriendWithBeerResponse(
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    string? Photo,
    IReadOnlyList<BeerFormat> Formats,
    decimal? Rating)
{
    public static FriendWithBeerResponse From(FriendWithBeer friend) => new(
        friend.Username.Value,
        friend.BadgeColor,
        friend.Tier,
        ProfilePhotoEndpoints.AddressOf(friend.Photo),
        friend.Formats,
        friend.Rating?.Stars);
}
