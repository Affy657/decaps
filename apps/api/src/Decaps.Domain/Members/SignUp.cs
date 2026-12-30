namespace Decaps.Domain.Members;

public sealed class SignUp
{
    private SignUp()
    {
    }

    public string TokenHash { get; private init; } = string.Empty;

    public EmailHash EmailHash { get; private init; }

    public EmailHash? MailboxHash { get; private init; }

    public DateTimeOffset ExpiresAt { get; private init; }

    public static SignUp Start(
        EmailHash email,
        SessionToken token,
        DateTimeOffset expiresAt,
        EmailHash? mailbox = null) =>
        new() { TokenHash = token.Hash(), EmailHash = email, MailboxHash = mailbox, ExpiresAt = expiresAt };
}
