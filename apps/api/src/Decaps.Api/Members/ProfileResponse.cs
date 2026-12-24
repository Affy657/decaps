using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public sealed record ProfileResponse(
    string Username,
    BadgeColor BadgeColor,
    string? Photo,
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
            ProfilePhotoEndpoints.AddressOf(member.Photo?.Name),
            member.Description.Value,
            member.Language,
            member.AdultConfirmedAt,
            member.AdditionsBlockedAt is not null,
            admins.Contains(member.EmailHash));
}
