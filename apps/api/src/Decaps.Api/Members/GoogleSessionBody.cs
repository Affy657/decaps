namespace Decaps.Api.Members;

public sealed record GoogleSessionBody(string Code, string ScreenKey, string? Invitation);
