using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Decaps.Infrastructure.Persistence;

internal static class SavedOrTaken
{
    public static async Task<bool> TrySaveChangesAsync(this DecapsDbContext context, CancellationToken cancellationToken)
    {
        try
        {
            await context.SaveChangesAsync(cancellationToken);
            return true;
        }
        catch (DbUpdateException failure) when (IsConflict(failure))
        {
            context.ChangeTracker.Clear();
            return false;
        }
    }

    private static bool IsConflict(DbUpdateException failure) =>
        failure is DbUpdateConcurrencyException
        || failure.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation };
}
