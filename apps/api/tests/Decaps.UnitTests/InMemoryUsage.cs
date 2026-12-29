using Decaps.Application.Usage;
using Decaps.Domain.Usage;

namespace Decaps.UnitTests;

internal sealed class InMemoryUsage : IUsage
{
    public List<Week> MemberCounts { get; } = [];

    public List<Week> Scans { get; } = [];

    public List<WeekOfUse> Weeks { get; } = [];

    public DateTimeOffset? JoinedUntil { get; private set; }

    public Task CountMembersAsync(Week week, CancellationToken cancellationToken)
    {
        MemberCounts.Add(week);
        return Task.CompletedTask;
    }

    public Task CountScanAsync(Week week, CancellationToken cancellationToken)
    {
        Scans.Add(week);
        return Task.CompletedTask;
    }

    public Task<IReadOnlyList<WeekOfUse>> ReadWeeksAsync(Week first, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<WeekOfUse>>([.. Weeks.Where(use => use.Week.Start >= first.Start)]);

    public Task<ReturningMembers> ReadReturningAsync(DateTimeOffset joinedUntil, CancellationToken cancellationToken)
    {
        JoinedUntil = joinedUntil;
        return Task.FromResult(new ReturningMembers(JoinedCount: 9, ReturnedCount: 6));
    }
}
