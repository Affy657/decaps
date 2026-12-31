namespace Decaps.Domain.Collections;

public static class OpeningWeek
{
    private static readonly DateTimeOffset Start = new(2026, 12, 31, 0, 0, 0, TimeSpan.FromHours(1));
    private static readonly DateTimeOffset End = new(2027, 1, 8, 0, 0, 0, TimeSpan.FromHours(1));

    public static int Raise(int count, DateTimeOffset now) =>
        now >= Start && now < End ? count * 2 : count;
}
