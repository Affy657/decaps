using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record FriendBeerResponse(
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    string? MemberPhoto,
    Guid BeerId,
    string? BeerName,
    BeerColor? BeerColor,
    BeerFormat Format,
    CatalogPhotoResponse? CatalogPhoto,
    decimal? Rating,
    DateTimeOffset AddedAt,
    bool Discovered,
    CheersResponse Cheers)
{
    public static FriendBeerResponse From(FriendBeer added) => new(
        added.Member.Username.Value,
        added.Member.BadgeColor,
        added.Member.Tier,
        ProfilePhotoEndpoints.AddressOf(added.Member.Photo),
        added.Beer.Id.Value,
        added.Beer.Described?.Name,
        added.Beer.Color,
        added.Format,
        CatalogPhotoResponse.Of(added.Beer.Described, added.Format),
        added.Rating?.Stars,
        added.AddedAt,
        added.IsDiscovery,
        CheersResponse.From(added.Cheers));
}
