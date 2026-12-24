namespace Decaps.Infrastructure.Members;

public sealed class SignInOptions
{
    public string EmailHashKey { get; set; } = string.Empty;

    public string GoogleClientId { get; set; } = string.Empty;

    public string GoogleClientSecret { get; set; } = string.Empty;

    public string GoogleReturnAddress { get; set; } = string.Empty;

    public string InvitationCode { get; set; } = string.Empty;

    public string ResendApiKey { get; set; } = string.Empty;

    public string EmailSender { get; set; } = string.Empty;
}
