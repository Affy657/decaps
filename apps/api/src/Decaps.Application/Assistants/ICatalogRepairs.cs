using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public interface ICatalogRepairs
{
    Task<RepairAnswer> RunAsync(
        CatalogRepair repair,
        Func<CancellationToken, Task<RepairAnswer>> change,
        CancellationToken cancellationToken);

    Task<DoneRepairs> ReadLatestAsync(int count, CancellationToken cancellationToken);
}
