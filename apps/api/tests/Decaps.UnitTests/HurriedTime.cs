namespace Decaps.UnitTests;

internal sealed class HurriedTime(DateTimeOffset now, Action onWait) : TimeProvider
{
    public List<TimeSpan> Waits { get; } = [];

    public override DateTimeOffset GetUtcNow() => now;

    public override ITimer CreateTimer(TimerCallback callback, object? state, TimeSpan dueTime, TimeSpan period)
    {
        Waits.Add(dueTime);
        onWait();
        return System.CreateTimer(callback, state, TimeSpan.Zero, period);
    }
}
