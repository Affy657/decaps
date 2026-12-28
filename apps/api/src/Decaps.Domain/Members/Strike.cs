using Decaps.Domain.Beers;

namespace Decaps.Domain.Members;

public sealed class Strike
{
    public const int MonthsCounted = 6;

    public static readonly TimeSpan TimeKeptOnceExpired = TimeSpan.FromDays(30);

    private Strike()
    {
    }

    public StrikeId Id { get; private init; }

    public MemberId MemberId { get; private init; }

    public StrikeReason Reason { get; private init; }

    public BeerName? BeerName { get; private init; }

    public bool IsSerious { get; private init; }

    public DateTimeOffset GivenAt { get; private init; }

    public DateTimeOffset ExpiresAt => GivenAt.AddMonths(MonthsCounted);

    public DateTimeOffset? AcknowledgedAt { get; private set; }

    public static Strike Give(StrikeId id, MemberId member, Offence offence, DateTimeOffset at) => new()
    {
        Id = id,
        MemberId = member,
        Reason = offence.Reason,
        BeerName = offence.BeerName,
        IsSerious = offence.IsSerious,
        GivenAt = at,
    };

    public bool CountsAt(DateTimeOffset at) => GivenAt <= at && at < ExpiresAt;

    public void Acknowledge(DateTimeOffset at) => AcknowledgedAt ??= at;
}
