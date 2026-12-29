using Decaps.Domain.Usage;

namespace Decaps.Application.Usage;

public sealed record WeekOfUse(
    Week Week,
    int MemberCount,
    int ScanCount,
    int AddedBeerCount,
    int FollowCount,
    int SentBeerCount)
{
    public static WeekOfUse Empty(Week week) =>
        new(week, MemberCount: 0, ScanCount: 0, AddedBeerCount: 0, FollowCount: 0, SentBeerCount: 0);
}
