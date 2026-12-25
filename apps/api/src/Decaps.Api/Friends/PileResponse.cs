using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record PileResponse(
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    string? Photo,
    bool IsYou,
    int BeerCount,
    IReadOnlyList<ColorCountResponse> Colors)
{
    public static PileResponse From(Pile pile) => new(
        pile.Username.Value,
        pile.BadgeColor,
        pile.Tier,
        ProfilePhotoEndpoints.AddressOf(pile.Photo),
        pile.IsYou,
        pile.BeerCount,
        [.. pile.Colors.Select(ColorCountResponse.From)]);
}
