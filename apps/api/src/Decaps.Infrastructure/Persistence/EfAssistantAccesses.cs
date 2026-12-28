using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class EfAssistantAccesses(DecapsDbContext context) : IAssistantAccesses
{
    public Task<AssistantAccess?> FindAsync(MemberId member, CancellationToken cancellationToken) =>
        context.AssistantAccesses.AsNoTracking()
            .SingleOrDefaultAsync(access => access.MemberId == member, cancellationToken);

    public Task<AssistantAccess?> FindByTokenAsync(AssistantSecret token, CancellationToken cancellationToken)
    {
        var hash = token.Hash();
        return context.AssistantAccesses.AsNoTracking()
            .SingleOrDefaultAsync(access => access.AccessTokenHash == hash, cancellationToken);
    }

    public Task ReplaceAsync(AssistantAccess access, CancellationToken cancellationToken) =>
        context.InTransactionAsync(
            async cancelled =>
            {
                await context.LockAsync(access.MemberId, cancelled);
                await ForgetAsync(access.MemberId, cancelled);
                context.Add(access);
                await context.SaveChangesAsync(cancelled);
                return access;
            },
            cancellationToken);

    public Task<AssistantAccess?> ChangeAsync(
        AssistantSecret presented,
        Func<AssistantAccess, TokenAnswer> change,
        CancellationToken cancellationToken) =>
        context.InTransactionAsync(
            async cancelled =>
            {
                if (await FindLockedAsync(presented.Hash(), cancelled) is not { } access)
                {
                    return null;
                }

                var answer = change(access);
                if (answer == TokenAnswer.Stolen)
                {
                    context.Remove(access);
                }

                await context.SaveChangesAsync(cancelled);
                return answer == TokenAnswer.Given ? access : null;
            },
            cancellationToken);

    public Task ForgetAsync(MemberId member, CancellationToken cancellationToken) =>
        context.AssistantAccesses.Where(access => access.MemberId == member).ExecuteDeleteAsync(cancellationToken);

    private async Task<AssistantAccess?> FindLockedAsync(string hash, CancellationToken cancellationToken)
    {
        await context.Database.ExecuteSqlAsync(
            $"""
            SELECT 1 FROM assistant_accesses
            WHERE {hash} IN (code_hash, refresh_token_hash, used_refresh_token_hash)
            FOR UPDATE
            """,
            cancellationToken);
        return await context.AssistantAccesses.SingleOrDefaultAsync(
            access => access.CodeHash == hash
                || access.RefreshTokenHash == hash
                || access.UsedRefreshTokenHash == hash,
            cancellationToken);
    }
}
