using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public sealed record MemberSummaryResponse(string Username, BadgeColor BadgeColor, int BeerCount, bool Followed)
{
    public static MemberSummaryResponse From(MemberSummary member) =>
        new(member.Username.Value, member.BadgeColor, member.BeerCount, member.IsFollowed);

    public static IReadOnlyList<MemberSummaryResponse> From(IReadOnlyList<MemberSummary> members) =>
        [.. members.Select(From)];
}
