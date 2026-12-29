namespace Decaps.Application.Usage;

public sealed record ReturningMembers(int JoinedCount, int ReturnedCount);

public sealed record UsageReport(IReadOnlyList<WeekOfUse> Weeks, ReturningMembers Returning);
