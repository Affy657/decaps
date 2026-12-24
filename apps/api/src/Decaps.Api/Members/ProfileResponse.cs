using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public sealed record ProfileResponse(
    string Username,
    BadgeColor BadgeColor,
    MemberLanguage Language,
    DateTimeOffset MemberSince)
{
    public static ProfileResponse From(Member member) =>
        new(member.Username.Value, member.BadgeColor, member.Language, member.AdultConfirmedAt);
}
