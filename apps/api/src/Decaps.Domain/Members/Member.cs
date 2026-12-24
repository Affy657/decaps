namespace Decaps.Domain.Members;

public sealed class Member
{
    private Member()
    {
    }

    public MemberId Id { get; private init; }

    public Username Username { get; private init; }

    public EmailHash EmailHash { get; private init; }

    public BadgeColor BadgeColor { get; private init; }

    public MemberLanguage Language { get; private init; }

    public DateTimeOffset AdultConfirmedAt { get; private init; }

    public DateTimeOffset? AdditionsBlockedAt { get; }

    public static Member Join(
        Username username,
        EmailHash emailHash,
        BadgeColor badgeColor,
        MemberLanguage language,
        DateTimeOffset adultConfirmedAt) => new()
        {
            Id = new MemberId(Guid.CreateVersion7(adultConfirmedAt)),
            Username = username,
            EmailHash = emailHash,
            BadgeColor = badgeColor,
            Language = language,
            AdultConfirmedAt = adultConfirmedAt,
        };
}
