using Decaps.Application.Usage;

namespace Decaps.Api.Usage;

public sealed record WeekOfUseResponse(
    DateOnly StartsOn,
    int MemberCount,
    int ScanCount,
    int AddedBeerCount,
    int FollowCount,
    int SentBeerCount)
{
    public static WeekOfUseResponse From(WeekOfUse use) => new(
        use.Week.FirstDay,
        use.MemberCount,
        use.ScanCount,
        use.AddedBeerCount,
        use.FollowCount,
        use.SentBeerCount);
}

public sealed record UsageResponse(IReadOnlyList<WeekOfUseResponse> Weeks, int JoinedCount, int ReturnedCount)
{
    public static UsageResponse From(UsageReport report) => new(
        [.. report.Weeks.Select(WeekOfUseResponse.From)],
        report.Returning.JoinedCount,
        report.Returning.ReturnedCount);
}
