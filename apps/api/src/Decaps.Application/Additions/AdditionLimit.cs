using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Additions;

public sealed record AdditionLimit(MemberId Member, int Count, DateTimeOffset Since)
{
    public const int Daily = 30;

    private static readonly TimeSpan Day = TimeSpan.FromDays(1);

    public static AdditionLimit Of(MemberId member, DateTimeOffset now) =>
        new(member, OpeningWeek.Raise(Daily, now), now - Day);
}
