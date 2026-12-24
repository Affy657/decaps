using Decaps.Domain.Photos;

namespace Decaps.Domain.Members;

public sealed class Member
{
    private Member()
    {
    }

    public MemberId Id { get; private init; }

    public Username Username { get; private set; }

    public EmailHash EmailHash { get; private init; }

    public BadgeColor BadgeColor { get; private set; }

    public MemberLanguage Language { get; private set; }

    public ProfileDescription Description { get; private set; }

    public ProfilePhoto? Photo { get; private set; }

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

    public void Edit(
        Username username,
        BadgeColor badgeColor,
        MemberLanguage language,
        ProfileDescription description) =>
        (Username, BadgeColor, Language, Description) = (username, badgeColor, language, description);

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

    public void Show(PhotoName? photo) => Photo = photo is { } name ? ProfilePhoto.Of(Id, name) : null;
}
