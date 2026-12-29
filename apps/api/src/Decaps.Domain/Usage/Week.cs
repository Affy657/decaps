namespace Decaps.Domain.Usage;

public readonly record struct Week
{
    public const int Days = 7;

    private Week(DateTimeOffset start) => Start = start;

    public DateTimeOffset Start { get; }

    public DateOnly FirstDay => DateOnly.FromDateTime(Start.UtcDateTime);

    public static Week Of(DateTimeOffset at)
    {
        var today = at.UtcDateTime.Date;
        var daysSinceMonday = ((int)today.DayOfWeek + Days - (int)DayOfWeek.Monday) % Days;
        return new Week(new DateTimeOffset(today.AddDays(-daysSinceMonday), TimeSpan.Zero));
    }

    public Week Back(int weeks) => new(Start.AddDays(-weeks * Days));
}
