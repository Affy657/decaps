using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

internal static class MemberRemoval
{
    public static Task RemoveAsync(
        this DecapsDbContext context,
        MemberId id,
        Func<Member, bool> isLeaving,
        DateTimeOffset now,
        CancellationToken cancellationToken) =>
        context.InTransactionAsync(
            async cancelled =>
            {
                await context.LockAsync(id, cancelled);
                var member = await context.Members.SingleOrDefaultAsync(candidate => candidate.Id == id, cancelled);
                if (member is null || !isLeaving(member))
                {
                    return false;
                }

                if (member.IsSuspended)
                {
                    await context.Exclusions
                        .Where(exclusion => exclusion.EmailHash == member.EmailHash)
                        .ExecuteDeleteAsync(cancelled);
                    context.Add(Exclusion.Of(member, now));
                    await context.SaveChangesAsync(cancelled);
                }

                await context.SignUps
                    .Where(signUp => signUp.EmailHash == member.EmailHash)
                    .ExecuteDeleteAsync(cancelled);
                await context.Members.Where(candidate => candidate.Id == id).ExecuteDeleteAsync(cancelled);
                return true;
            },
            cancellationToken);
}
