using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberLock
{
    public static Task LockAsync(this DecapsDbContext context, MemberId member, CancellationToken cancellationToken) =>
        context.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM members WHERE id = {member.Value} FOR NO KEY UPDATE",
            cancellationToken);

    public static Task LockAsync(this DecapsDbContext context, Gtin code, CancellationToken cancellationToken) =>
        context.Database.ExecuteSqlAsync(
            $"SELECT pg_advisory_xact_lock(hashtextextended({code.Value}, 0))",
            cancellationToken);

    public static Task LockAsync(this DecapsDbContext context, BeerId beer, CancellationToken cancellationToken) =>
        context.Database.ExecuteSqlAsync(
            $"SELECT pg_advisory_xact_lock(hashtextextended({beer.Value.ToString()}, 0))",
            cancellationToken);

    public static Task<TResult> WithBothLockedAsync<TResult>(
        this DecapsDbContext context,
        MemberId one,
        MemberId other,
        Func<CancellationToken, Task<TResult>> change,
        CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                context.ChangeTracker.Clear();
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                foreach (var member in new[] { one, other }.OrderBy(member => member.Value))
                {
                    await context.LockAsync(member, cancelled);
                }

                var result = await change(cancelled);
                await transaction.CommitAsync(cancelled);
                return result;
            },
            cancellationToken);
}
