using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class Transactions
{
    public static Task<TResult> InTransactionAsync<TResult>(
        this DecapsDbContext context,
        Func<CancellationToken, Task<TResult>> act,
        CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                context.ChangeTracker.Clear();
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                var result = await act(cancelled);
                await transaction.CommitAsync(cancelled);
                return result;
            },
            cancellationToken);
}
