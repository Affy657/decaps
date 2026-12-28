using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfAdminKeyStore(DecapsDbContext context) : IAdminKeyStore
{
    public Task<AdminKey?> FindAsync(EmailHash email, CancellationToken cancellationToken) =>
        context.AdminKeys.AsNoTracking().SingleOrDefaultAsync(key => key.EmailHash == email, cancellationToken);

    public Task<TResult> ChangeAsync<TResult>(
        EmailHash email,
        Func<AdminKey, TResult> change,
        CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                context.ChangeTracker.Clear();
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                var key = await LockAsync(email, cancelled);
                var result = change(key);
                await context.SaveChangesAsync(cancelled);
                await transaction.CommitAsync(cancelled);
                return result;
            },
            cancellationToken);

    public async Task ForgetAllAsync(CancellationToken cancellationToken)
    {
        await context.Sessions
            .Where(session => session.AdminProvenAt != null)
            .ExecuteUpdateAsync(
                change => change.SetProperty(session => session.AdminProvenAt, (DateTimeOffset?)null),
                cancellationToken);
        await context.AdminKeys.ExecuteDeleteAsync(cancellationToken);
    }

    private async Task<AdminKey> LockAsync(EmailHash email, CancellationToken cancellationToken)
    {
        await context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO admin_keys (email_hash, recovery_code_hashes, last_step, wrong_codes)
            VALUES ({email.Value}, ARRAY[]::text[], 0, 0)
            ON CONFLICT DO NOTHING
            """,
            cancellationToken);
        await context.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM admin_keys WHERE email_hash = {email.Value} FOR UPDATE",
            cancellationToken);
        return await context.AdminKeys.SingleAsync(key => key.EmailHash == email, cancellationToken);
    }
}
