using Decaps.Domain.Usage;

namespace Decaps.Application.Usage;

public interface IUsage
{
    Task CountMembersAsync(Week week, CancellationToken cancellationToken);

    Task CountScanAsync(Week week, CancellationToken cancellationToken);

    Task<IReadOnlyList<WeekOfUse>> ReadWeeksAsync(Week first, CancellationToken cancellationToken);

    Task<ReturningMembers> ReadReturningAsync(DateTimeOffset joinedUntil, CancellationToken cancellationToken);
}
