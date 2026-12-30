using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public sealed record ProfileChangesBody(
    string? Username = null,
    BadgeColor? BadgeColor = null,
    MemberLanguage? Language = null,
    string? Description = null,
    bool? InWorldLeaderboard = null);
