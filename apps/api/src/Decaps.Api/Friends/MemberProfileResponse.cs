using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record MemberProfileResponse(
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    string? Photo,
    string Description,
    DateTimeOffset MemberSince,
    bool Followed,
    IReadOnlyList<FavoriteBeerResponse> Favorites,
    int BeerCount,
    IReadOnlyList<ColorCountResponse> Colors,
    int FormatCount,
    decimal? AverageRating,
    int Level,
    int CommonBeerCount)
{
    public static MemberProfileResponse From(MemberProfile profile) => new(
        profile.Member.Username.Value,
        profile.Member.BadgeColor,
        profile.Statistics.Progress.Tier,
        ProfilePhotoEndpoints.AddressOf(profile.Member.Photo?.Name),
        profile.Member.Description.Value,
        profile.Member.AdultConfirmedAt,
        profile.IsFollowed,
        [.. profile.Favorites.Select(FavoriteBeerResponse.From)],
        profile.Statistics.Beers.Count,
        [.. profile.Statistics.Colors.Select(ColorCountResponse.From)],
        profile.Statistics.FormatCount,
        profile.Statistics.AverageRating,
        profile.Statistics.Progress.Level,
        profile.CommonBeerCount);
}
