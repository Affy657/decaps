using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public sealed record OwnSessionResponse(
    Guid Id,
    DeviceSystem? System,
    Browser? Browser,
    DateTimeOffset OpenedAt,
    DateOnly? LastUsedOn,
    bool IsCurrent)
{
    public static OwnSessionResponse From(Session session, SessionToken? current) => new(
        session.Id.Value,
        session.System,
        session.Browser,
        session.OpenedAt,
        session.LastUsedOn,
        session.TokenHash == current?.Hash());
}
