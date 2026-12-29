using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCatalogRepairs(DecapsDbContext context) : ICatalogRepairs
{
    public Task<RepairAnswer> RunAsync(
        CatalogRepair repair,
        Func<CancellationToken, Task<RepairAnswer>> change,
        CancellationToken cancellationToken) =>
        context.InTransactionAsync(
            async cancelled =>
            {
                await context.Database.ExecuteSqlRawAsync(
                    "LOCK TABLE catalog_repairs IN SHARE ROW EXCLUSIVE MODE",
                    cancelled);
                var start = CatalogRepair.StartOfDay(repair.RepairedAt);
                if (await context.CatalogRepairs.CountAsync(done => done.RepairedAt > start, cancelled)
                    >= CatalogRepair.DailyLimit)
                {
                    return RepairAnswer.LimitReached;
                }

                var answer = await change(cancelled);
                if (answer == RepairAnswer.Done)
                {
                    context.Add(repair);
                    await context.SaveChangesAsync(cancelled);
                }

                return answer;
            },
            cancellationToken);

    public async Task<DoneRepairs> ReadLatestAsync(int count, CancellationToken cancellationToken) => new(
        await context.CatalogRepairs.CountAsync(cancellationToken),
        await context.CatalogRepairs.AsNoTracking()
            .OrderByDescending(repair => repair.RepairedAt)
            .ThenByDescending(repair => repair.Id)
            .Take(count)
            .ToListAsync(cancellationToken));
}
