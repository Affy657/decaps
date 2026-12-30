using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Decaps.Infrastructure.Persistence;

internal static class DatabaseConflicts
{
    private const string LinkToBeer = "_beers_beer_id";

    public static async Task<bool> TrySaveChangesAsync(
        this DbContext context,
        CancellationToken cancellationToken,
        bool acceptChanges = true)
    {
        try
        {
            await context.SaveChangesAsync(acceptChanges, cancellationToken);
            return true;
        }
        catch (DbUpdateException failure) when (IsConflict(failure))
        {
            context.ChangeTracker.Clear();
            return false;
        }
    }

    public static bool LeadsToNothing(this DbUpdateException failure) =>
        failure.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation };

    private static bool IsConflict(DbUpdateException failure) =>
        failure is DbUpdateConcurrencyException
        || (failure.InnerException is PostgresException conflict && IsConflict(conflict));

    private static bool IsConflict(PostgresException conflict) =>
        conflict.SqlState == PostgresErrorCodes.UniqueViolation
        || (conflict.SqlState is PostgresErrorCodes.ForeignKeyViolation or PostgresErrorCodes.RestrictViolation
            && conflict.ConstraintName?.EndsWith(LinkToBeer, StringComparison.Ordinal) == true);
}
