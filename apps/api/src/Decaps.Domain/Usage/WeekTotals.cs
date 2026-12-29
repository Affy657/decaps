namespace Decaps.Domain.Usage;

public sealed record WeekTotals(DateTimeOffset StartsAt, int MemberCount, int ScanCount);
