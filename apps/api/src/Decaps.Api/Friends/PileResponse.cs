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
    IReadOnlyList<ColorCountResponse> Colors,
    ScoresResponse Scores)
{
    public static PileResponse From(Pile pile) => new(
        pile.Member.Username.Value,
        pile.Member.BadgeColor,
        pile.Member.Tier,
        ProfilePhotoEndpoints.AddressOf(pile.Member.Photo),
        pile.IsYou,
        pile.Scores.Beers,
        [.. pile.Colors.Select(ColorCountResponse.From)],
        ScoresResponse.From(pile.Scores));
}
