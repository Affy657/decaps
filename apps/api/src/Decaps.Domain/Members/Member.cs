using Decaps.Domain.Beers;

namespace Decaps.Domain.Members;

public sealed class Member
{
    private Member()
    {
    }

    public MemberId Id { get; private init; }

    public Username Username { get; private init; }

    public BeerColor BadgeColor { get; private init; }

    public MemberLanguage Language { get; private init; }

    public DateTimeOffset AdultConfirmedAt { get; private init; }

    public static Member Join(
        Username username,
        BeerColor badgeColor,
        MemberLanguage language,
        DateTimeOffset adultConfirmedAt) => new()
        {
            Id = new MemberId(Guid.CreateVersion7(adultConfirmedAt)),
            Username = username,
            BadgeColor = badgeColor,
            Language = language,
            AdultConfirmedAt = adultConfirmedAt,
        };
}
