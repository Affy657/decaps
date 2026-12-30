using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record LoginCodeRequest(
    EmailAddress Email,
    MemberLanguage Language,
    string? Invitation,
    ScreenHash? Screen,
    string? Visitor);
