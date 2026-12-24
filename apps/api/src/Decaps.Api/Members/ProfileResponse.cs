using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public sealed record ProfileResponse(
    string Username,
    BadgeColor BadgeColor,
    string Description,
    MemberLanguage Language,
    DateTimeOffset MemberSince,
    bool AdditionsBlocked,
    bool IsAdmin)
{
    public static ProfileResponse From(Member member, IAdminList admins) =>
        new(
            member.Username.Value,
            member.BadgeColor,
            member.Description.Value,
            member.Language,
            member.AdultConfirmedAt,
            member.AdditionsBlockedAt is not null,
            admins.Contains(member.EmailHash));
}
