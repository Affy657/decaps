namespace Decaps.Domain.Members;

public sealed class Member
{
    public static readonly TimeSpan TimeToContest = TimeSpan.FromDays(30);

    private static readonly TimeSpan FirstDay = TimeSpan.FromDays(1);

    private Member()
    {
    }

    public MemberId Id { get; private init; }

    public Username Username { get; private set; }

    public EmailHash EmailHash { get; private init; }

    public EmailHash? MailboxHash { get; private init; }

    public BadgeColor BadgeColor { get; private set; }

    public MemberLanguage Language { get; private set; }

    public ProfileDescription Description { get; private set; }

    public ProfilePhoto? Photo { get; private set; }

    public bool IsInWorldLeaderboard { get; private set; } = true;

    public DateTimeOffset AdultConfirmedAt { get; private init; }

    public DateTimeOffset? AdditionsBlockedAt { get; }

    public DateTimeOffset? AdditionsBlockedUntil { get; private set; }

    public DateTimeOffset? SuspendedAt { get; private set; }

    public bool IsSuspended => SuspendedAt is not null;

    public DateTimeOffset? DeletionAt => SuspendedAt + TimeToContest;

    public static Member Join(
        Username username,
        EmailHash emailHash,
        BadgeColor badgeColor,
        MemberLanguage language,
        DateTimeOffset adultConfirmedAt,
        EmailHash? mailboxHash = null) => new()
        {
            Id = new MemberId(Guid.CreateVersion7(adultConfirmedAt)),
            Username = username,
            EmailHash = emailHash,
            MailboxHash = mailboxHash,
            BadgeColor = badgeColor,
            Language = language,
            AdultConfirmedAt = adultConfirmedAt,
        };

    public void Edit(
        Username username,
        BadgeColor badgeColor,
        MemberLanguage language,
        ProfileDescription description,
        bool isInWorldLeaderboard) =>
        (Username, BadgeColor, Language, Description, IsInWorldLeaderboard) =
            (username, badgeColor, language, description, isInWorldLeaderboard);

    public void Answer(Standing standing) =>
        (AdditionsBlockedUntil, SuspendedAt) = (standing.AdditionsBlockedUntil, standing.SuspendedAt);

    public bool IsInFirstDayAt(DateTimeOffset at) => at < AdultConfirmedAt + FirstDay;

    public bool AreAdditionsBlockedAt(DateTimeOffset at) => AdditionsBlockedAt is not null || AdditionsBlockedUntil > at;

    public DateTimeOffset? EndOfBlockAt(DateTimeOffset at) =>
        AdditionsBlockedAt is null && AdditionsBlockedUntil > at ? AdditionsBlockedUntil : null;

    public string? ContentOf(ReportSubject subject) => subject switch
    {
        ReportSubject.Photo => Photo?.Name.Value,
        ReportSubject.Username => Username.Value,
        _ => Description.Value,
    };

    public void TakeBack(ReportSubject subject)
    {
        switch (subject)
        {
            case ReportSubject.Photo:
                Show(null);
                break;
            case ReportSubject.Username:
                Username = Username.Neutral(Language);
                break;
            default:
                Description = default;
                break;
        }
    }

    public void Show(ProfilePhoto? photo)
    {
        photo?.EndAnnouncement();
        Photo = photo;
    }
}
