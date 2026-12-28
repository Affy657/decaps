using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfSignInAlertStore(DecapsDbContext context) : ISignInAlertStore
{
    public Task<bool> AddUnlessTooManyAsync(SignInAlert alert, CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                await context.Database.ExecuteSqlAsync(
                    $"LOCK TABLE sign_in_alerts IN SHARE ROW EXCLUSIVE MODE",
                    cancelled);
                var earlier = await context.SignInAlerts.AsNoTracking()
                    .Where(other => other.SentAt > alert.SentAt - SignInAlert.Memory)
                    .ToListAsync(cancelled);
                if (!alert.IsAllowedAfter(earlier))
                {
                    return false;
                }

                context.ChangeTracker.Clear();
                context.SignInAlerts.Add(alert);
                await context.SaveChangesAsync(cancelled);
                await transaction.CommitAsync(cancelled);
                return true;
            },
            cancellationToken);
}
