using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record WorldPlaceResponse(
    int Place,
    int Rank,
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    string? Photo,
    bool IsYou,
    int BeerCount,
    IReadOnlyList<ColorCountResponse> Colors,
    ScoresResponse Scores)
{
    public static WorldPlaceResponse From(WorldPlace place) => new(
        place.Place,
        place.Rank,
        place.Pile.Member.Username.Value,
        place.Pile.Member.BadgeColor,
        place.Pile.Member.Tier,
        ProfilePhotoEndpoints.AddressOf(place.Pile.Member.Photo),
        place.Pile.IsYou,
        place.Pile.Scores.Beers,
        [.. place.Pile.Colors.Select(ColorCountResponse.From)],
        ScoresResponse.From(place.Pile.Scores));
}
