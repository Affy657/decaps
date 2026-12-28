namespace Decaps.Domain.Members;

public sealed class GoogleReturn
{
    public const int LongestSealedEmail = 1100;

    private static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(2);

    private GoogleReturn()
    {
    }

    public string CodeHash { get; private init; } = string.Empty;

    public ScreenHash Screen { get; private init; }

    public EmailHash EmailHash { get; private init; }

    public string? SealedEmail { get; private init; }

    public DateTimeOffset ExpiresAt { get; private init; }

    public static GoogleReturn ReceiveAt(
        DateTimeOffset now,
        EmailHash email,
        ScreenHash screen,
        ReturnCode code,
        string? sealedEmail = null) => new()
        {
            CodeHash = code.Hash(),
            Screen = screen,
            EmailHash = email,
            SealedEmail = sealedEmail,
            ExpiresAt = now + Lifetime,
        };

    public bool Accepts(string screenKey, DateTimeOffset now) => Screen == ScreenHash.Of(screenKey) && ExpiresAt > now;
}
