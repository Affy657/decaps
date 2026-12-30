using Decaps.Application.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal sealed record SentAddition(
    Gtin? Code,
    IQueryable<object> Saved,
    IQueryable<object>? CodeTaken,
    PhotoName? Photo,
    IReadOnlyCollection<object> Rows)
{
    public Func<CancellationToken, Task> Alongside { get; init; } = _ => Task.CompletedTask;
}

internal static class LimitedAdditions
{
    public static Task<AdditionOutcome> AddUnlessTooManyAsync(
        this DecapsDbContext context,
        SentAddition sent,
        AdditionLimit limit,
        CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                context.ChangeTracker.Clear();
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                await context.LockAsync(limit.Member, cancelled);
                if (await sent.Saved.AnyAsync(cancelled))
                {
                    return AdditionOutcome.Added;
                }

                if (await context.CountAdditionsAsync(limit.Member, limit.Since, cancelled) >= limit.Count)
                {
                    return AdditionOutcome.TooMany;
                }

                if (sent.Code is { } code)
                {
                    await context.LockAsync(code, cancelled);
                }

                if (sent.CodeTaken is not null && await sent.CodeTaken.AnyAsync(cancelled))
                {
                    return AdditionOutcome.CodeTaken;
                }

                context.AddRange(sent.Rows);
                if (!await context.TrySaveChangesAsync(cancelled))
                {
                    return AdditionOutcome.CodeTaken;
                }

                await sent.Alongside(cancelled);
                await context.ProfilePhotos.Where(announced => announced.Name == sent.Photo).ExecuteDeleteAsync(cancelled);
                await transaction.CommitAsync(cancelled);
                return AdditionOutcome.Added;
            },
            cancellationToken);
}
