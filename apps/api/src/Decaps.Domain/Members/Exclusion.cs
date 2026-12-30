namespace Decaps.Domain.Members;

public sealed class Exclusion
{
    private const int Years = 1;

    private Exclusion()
    {
    }

    public EmailHash EmailHash { get; private init; }

    public EmailHash? MailboxHash { get; private init; }

    public DateTimeOffset EndsAt { get; private init; }

    public static Exclusion Of(Member deleted, DateTimeOffset at) =>
        new()
        {
            EmailHash = deleted.EmailHash,
            MailboxHash = deleted.MailboxHash,
            EndsAt = at.AddYears(Years),
        };
}
