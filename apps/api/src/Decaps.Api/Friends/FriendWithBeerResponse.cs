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
        friend.Member.Username.Value,
        friend.Member.BadgeColor,
        friend.Member.Tier,
        ProfilePhotoEndpoints.AddressOf(friend.Member.Photo),
        friend.Formats,
        friend.Rating?.Stars);
}
