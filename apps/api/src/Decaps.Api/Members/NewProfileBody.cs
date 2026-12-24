using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public sealed record NewProfileBody(
    string Username,
    BadgeColor BadgeColor,
    MemberLanguage Language,
    bool AdultConfirmed);
