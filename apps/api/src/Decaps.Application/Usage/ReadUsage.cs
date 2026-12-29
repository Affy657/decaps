using Decaps.Domain.Usage;

namespace Decaps.Application.Usage;

public sealed class ReadUsage(IUsage usage, TimeProvider time)
{
    private const int WeeksShown = 6;

    public async Task<UsageReport> ExecuteAsync(CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        var thisWeek = Week.Of(now);
        await usage.CountMembersAsync(thisWeek, cancellationToken);
        var counted = (await usage.ReadWeeksAsync(thisWeek.Back(WeeksShown - 1), cancellationToken))
            .ToDictionary(use => use.Week);
        return new UsageReport(
            [
                .. Enumerable.Range(0, WeeksShown)
                    .Select(place => thisWeek.Back(WeeksShown - 1 - place))
                    .SkipWhile(week => !counted.ContainsKey(week))
                    .Select(week => counted.GetValueOrDefault(week, WeekOfUse.Empty(week))),
            ],
            await usage.ReadReturningAsync(now.AddDays(-Week.Days), cancellationToken));
    }
}
