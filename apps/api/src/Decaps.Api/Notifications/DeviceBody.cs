namespace Decaps.Api.Notifications;

public sealed record DeviceBody(string? Address, string? PublicKey, string? Secret);
