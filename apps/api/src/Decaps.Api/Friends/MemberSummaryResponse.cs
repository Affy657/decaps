using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record MemberSummaryResponse(
    string Username,
    BadgeColor BadgeColor,
    Tier? Tier,
    string? Photo,
    int BeerCount,
    bool Followed)
{
    public static MemberSummaryResponse From(MemberSummary member) =>
        new(
            member.Member.Username.Value,
            member.Member.BadgeColor,
            member.Member.Tier,
            ProfilePhotoEndpoints.AddressOf(member.Member.Photo),
            member.BeerCount,
            member.IsFollowed);

    public static IReadOnlyList<MemberSummaryResponse> From(IReadOnlyList<MemberSummary> members) =>
        [.. members.Select(From)];
}
