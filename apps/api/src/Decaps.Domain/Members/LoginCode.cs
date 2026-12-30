namespace Decaps.Domain.Members;

public sealed class LoginCode
{
    private const int Attempts = 5;

    private static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(10);

    private LoginCode()
    {
    }

    public LoginCodeId Id { get; private init; }

    public EmailHash EmailHash { get; private init; }

    public string CodeHash { get; private init; } = string.Empty;

    public DateTimeOffset SentAt { get; private init; }

    public DateTimeOffset ExpiresAt { get; private init; }

    public bool IsEmailed { get; private init; }

    public bool IsInvited { get; private init; }

    public ScreenHash? Screen { get; private init; }

    public VisitorHash? Visitor { get; private init; }

    public int AttemptsLeft { get; private init; }

    public static LoginCode Send(
        EmailHash email,
        string codeHash,
        DateTimeOffset sentAt,
        bool isEmailed,
        bool isInvited = false,
        LoginCodeOrigin origin = default) => new()
        {
            Id = new LoginCodeId(Guid.CreateVersion7(sentAt)),
            EmailHash = email,
            CodeHash = codeHash,
            SentAt = sentAt,
            ExpiresAt = sentAt + Lifetime,
            IsEmailed = isEmailed,
            IsInvited = isInvited,
            Screen = origin.Screen,
            Visitor = origin.Visitor,
            AttemptsLeft = Attempts,
        };
}
