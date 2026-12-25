using Decaps.Application.Friends;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record PublicProfileResponse(
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    int BeerCount,
    int FormatCount)
{
    public static PublicProfileResponse From(PublicProfile profile) => new(
        profile.Username.Value,
        profile.BadgeColor,
        profile.Tier,
        profile.BeerCount,
        profile.FormatCount);
}
