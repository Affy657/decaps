namespace Decaps.Api.Members;

public sealed record SessionBody(string Email, string Code, string? ScreenKey = null);
