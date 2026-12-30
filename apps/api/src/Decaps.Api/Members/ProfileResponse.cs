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
    bool InWorldLeaderboard,
    bool AdditionsBlocked,
    DateTimeOffset? AdditionsBlockedUntil,
    DateTimeOffset? DeletionAt,
    bool IsAdmin)
{
    public static ProfileResponse From(Member member, IAdminList admins, DateTimeOffset now) =>
        new(
            member.Username.Value,
            member.BadgeColor,
            ProfilePhotoEndpoints.AddressOf(member.Photo?.Name),
            member.Description.Value,
            member.Language,
            member.AdultConfirmedAt,
            member.IsInWorldLeaderboard,
            member.AreAdditionsBlockedAt(now),
            member.EndOfBlockAt(now),
            member.DeletionAt,
            admins.Contains(member.EmailHash));
}
