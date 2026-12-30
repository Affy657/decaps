using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record ProfileChanges(
    Username? Username = null,
    BadgeColor? BadgeColor = null,
    MemberLanguage? Language = null,
    ProfileDescription? Description = null,
    bool? IsInWorldLeaderboard = null)
{
    public void ApplyTo(Member member) => member.Edit(
        Username ?? member.Username,
        BadgeColor ?? member.BadgeColor,
        Language ?? member.Language,
        Description ?? member.Description,
        IsInWorldLeaderboard ?? member.IsInWorldLeaderboard);
}
