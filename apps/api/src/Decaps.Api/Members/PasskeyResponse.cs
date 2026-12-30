using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public sealed record PasskeyResponse(
    Guid Id,
    PasskeyManager? Manager,
    DeviceSystem? System,
    Browser? Browser,
    DateTimeOffset CreatedAt,
    DateOnly? LastUsedOn)
{
    public static PasskeyResponse From(Passkey passkey) => new(
        passkey.Id.Value,
        passkey.Manager,
        passkey.System,
        passkey.Browser,
        passkey.CreatedAt,
        passkey.LastUsedOn);
}
