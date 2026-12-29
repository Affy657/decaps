using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public interface ICatalogRepairs
{
    Task<RepairAnswer> RunAsync(
        DateTimeOffset now,
        Func<CancellationToken, Task<AttemptedRepair>> attempt,
        CancellationToken cancellationToken);

    Task<DoneRepairs> ReadLatestAsync(int count, CancellationToken cancellationToken);
}
