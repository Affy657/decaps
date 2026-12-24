using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record PublicProfileResponse(string Username, BadgeColor BadgeColor, int BeerCount, int FormatCount)
{
    public static PublicProfileResponse From(PublicProfile profile) => new(
        profile.Username.Value,
        profile.BadgeColor,
        profile.BeerCount,
        profile.FormatCount);
}
