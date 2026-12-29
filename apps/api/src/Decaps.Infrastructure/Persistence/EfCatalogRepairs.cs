using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfCatalogRepairs(DecapsDbContext context) : ICatalogRepairs
{
    public Task<RepairAnswer> RunAsync(
        DateTimeOffset now,
        Func<CancellationToken, Task<AttemptedRepair>> attempt,
        CancellationToken cancellationToken) =>
        context.InTransactionAsync(
            async cancelled =>
            {
                await context.Database.ExecuteSqlRawAsync(
                    "LOCK TABLE catalog_repairs IN SHARE ROW EXCLUSIVE MODE",
                    cancelled);
                var start = CatalogRepair.StartOfDay(now);
                if (await context.CatalogRepairs.CountAsync(done => done.RepairedAt > start, cancelled)
                    >= CatalogRepair.DailyLimit)
                {
                    return RepairAnswer.LimitReached;
                }

                var (answer, repair) = await attempt(cancelled);
                if (repair is not null)
                {
                    context.Add(repair);
                    await context.SaveChangesAsync(cancelled);
                }

                return answer;
            },
            answer => answer == RepairAnswer.Done,
            cancellationToken);

    public Task<bool> HasApprovedAsync(BeerId beer, CancellationToken cancellationToken) =>
        context.CatalogRepairs.AnyAsync(
            repair => repair.Kind == RepairKind.AdditionApproved
                && repair.BeerId == beer
                && context.Additions.Any(addition => addition.BeerId == beer
                    && addition.Name != null
                    && addition.DecidedAt == repair.RepairedAt),
            cancellationToken);

    public async Task<DoneRepairs> ReadLatestAsync(int count, CancellationToken cancellationToken) => new(
        await context.CatalogRepairs.CountAsync(cancellationToken),
        await context.CatalogRepairs.AsNoTracking()
            .OrderByDescending(repair => repair.RepairedAt)
            .ThenByDescending(repair => repair.Id)
            .Take(count)
            .ToListAsync(cancellationToken));
}
