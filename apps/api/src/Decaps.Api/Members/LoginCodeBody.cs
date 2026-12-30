using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public sealed record LoginCodeBody(
    string Email,
    MemberLanguage Language,
    string? Invitation = null,
    string? Screen = null);
