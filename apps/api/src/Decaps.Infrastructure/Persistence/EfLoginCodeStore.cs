using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfLoginCodeStore(DecapsDbContext context) : ILoginCodeStore
{
    public Task<LoginCodeAnswer> AddUnlessTooManyAsync(LoginCode code, CancellationToken cancellationToken) =>
        context.Database.CreateExecutionStrategy().ExecuteAsync(
            async cancelled =>
            {
                await using var transaction = await context.Database.BeginTransactionAsync(cancelled);
                await context.Database.ExecuteSqlAsync(
                    $"LOCK TABLE login_codes IN SHARE ROW EXCLUSIVE MODE",
                    cancelled);
                var answer = LoginCodeLimits.AnswerTo(code, await ReadHistoryAsync(code, cancelled));
                if (answer is LoginCodeAnswer.Allowed)
                {
                    context.ChangeTracker.Clear();
                    context.LoginCodes.Add(code);
                    await context.SaveChangesAsync(cancelled);
                    await transaction.CommitAsync(cancelled);
                }

                return answer;
            },
            cancellationToken);

    public async Task<LoginAttempt?> TakeAttemptAsync(
        EmailHash email,
        ScreenHash? screen,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var latest = await context.LoginCodes.AsNoTracking()
            .Where(code => code.EmailHash == email && code.Screen == screen)
            .OrderByDescending(code => code.IsEmailed)
            .ThenByDescending(code => code.SentAt)
            .FirstOrDefaultAsync(cancellationToken);
        if (latest is null)
        {
            return null;
        }

        var taken = await context.Database
            .SqlQuery<int>(
                $"""
                UPDATE login_codes SET attempts_left = attempts_left - 1
                WHERE id = {latest.Id.Value} AND attempts_left > 0 AND expires_at > {now}
                RETURNING attempts_left
                """)
            .ToListAsync(cancellationToken);
        return taken is [var attemptsLeft]
            ? new LoginAttempt(latest.Id, latest.CodeHash, latest.IsEmailed, attemptsLeft)
            : null;
    }

    public async Task<bool> TryUseAsync(LoginCodeId code, DateTimeOffset now, CancellationToken cancellationToken) =>
        await context.LoginCodes
            .Where(candidate => candidate.Id == code && candidate.ExpiresAt > now)
            .ExecuteUpdateAsync(
                update => update.SetProperty(candidate => candidate.ExpiresAt, candidate => candidate.SentAt),
                cancellationToken) > 0;

    private async Task<LoginCodeHistory> ReadHistoryAsync(LoginCode code, CancellationToken cancellationToken)
    {
        var kept = await context.LoginCodes
            .Where(other => other.SentAt > code.SentAt - LoginCodeLimits.Memory)
            .Where(other => other.IsEmailed || other.EmailHash == code.EmailHash)
            .Select(other => new { other.EmailHash, other.Visitor, other.IsEmailed, other.IsInvited, other.SentAt })
            .ToListAsync(cancellationToken);
        var forTheAddress = kept.Where(other => other.EmailHash == code.EmailHash).ToList();
        return new LoginCodeHistory(
            [.. forTheAddress.Where(other => other.Visitor == code.Visitor).Select(other => other.SentAt)],
            [.. forTheAddress.Select(other => other.SentAt)],
            [.. kept.Where(other => other.IsEmailed).Select(other => other.SentAt)],
            [.. kept.Where(other => other.IsInvited).Select(other => other.SentAt)]);
    }
}
