using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;

namespace Decaps.Application.Assistants;

public interface ICatalogRepairs
{
    Task<RepairAnswer> RunAsync(
        DateTimeOffset now,
        Func<CancellationToken, Task<AttemptedRepair>> attempt,
        CancellationToken cancellationToken);

    Task<bool> HasApprovedAsync(BeerId beer, CancellationToken cancellationToken);

    Task<DoneRepairs> ReadLatestAsync(int count, CancellationToken cancellationToken);
}
