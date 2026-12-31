namespace Decaps.Domain.Collections;

public static class ScanLimits
{
    private const int FreeAdditions = 10;

    private static readonly IReadOnlyList<ScanLimit> All =
    [
        new(5, TimeSpan.FromMinutes(10)),
        new(8, TimeSpan.FromHours(1)),
        new(15, TimeSpan.FromHours(4)),
        new(30, TimeSpan.FromHours(24)),
    ];

    public static TimeSpan WaitAfter(IEnumerable<DateTimeOffset> additions, DateTimeOffset now)
    {
        var counted = additions.Order().Skip(FreeAdditions).ToList();
        return All.Max(limit => limit.RemainingAfter(counted, now));
    }

    private sealed record ScanLimit(int Count, TimeSpan Period)
    {
        public TimeSpan RemainingAfter(List<DateTimeOffset> additions, DateTimeOffset now)
        {
            var recent = additions.FindAll(at => at > now - Period);
            var most = OpeningWeek.Raise(Count, now);
            return recent.Count < most ? TimeSpan.Zero : recent[^most] + Period - now;
        }
    }
}
